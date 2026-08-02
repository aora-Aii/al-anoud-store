import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MAX_PASSWORD_LENGTH = 72;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "الطريقة غير مسموحة" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "صيغة الطلب غير صحيحة" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { action, email, password } = (body ?? {}) as {
      action?: string; email?: string; password?: string;
    };

    if (!action) {
      return new Response(
        JSON.stringify({ error: "الإجراء مطلوب" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ------------------------------------------------------------------
    // SIGNUP — create the first (and only) admin account
    // ------------------------------------------------------------------
    if (action === "signup") {
      if (!email || !password) {
        return new Response(
          JSON.stringify({ error: "البريد الإلكتروني وكلمة المرور مطلوبة" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (password.length < 6 || password.length > MAX_PASSWORD_LENGTH) {
        return new Response(
          JSON.stringify({ error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const normalizedEmail = email.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(normalizedEmail)) {
        return new Response(
          JSON.stringify({ error: "صيغة البريد الإلكتروني غير صحيحة" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Block signup if any admin already exists (one-admin rule)
      const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers();
      if (listError) {
        return new Response(
          JSON.stringify({ error: "تعذر التحقق من حالة المدير" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const adminExists = existingUsers.users.some(
        (u) => u.app_metadata?.is_admin === "true"
      );
      if (adminExists) {
        return new Response(
          JSON.stringify({ error: "يوجد مدير مسجل بالفعل. تواصل مع الدعم." }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { error: createError } = await supabase.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        app_metadata: { is_admin: "true" },
      });

      if (createError) {
        const msg = createError.message.toLowerCase();
        let arabic = "حدث خطأ في إنشاء حساب المدير";
        if (msg.includes("already") || msg.includes("registered")) {
          arabic = "هذا البريد مسجل بالفعل";
        }
        return new Response(
          JSON.stringify({ error: arabic }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const anonClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!
      );
      const { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError || !signInData.session) {
        return new Response(
          JSON.stringify({ error: "تم إنشاء الحساب ولكن تعذر تسجيل الدخول. حاول مرة أخرى." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          session: signInData.session,
          message: "تم إنشاء حساب المدير بنجاح",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ------------------------------------------------------------------
    // CHECK — verify whether the bearer token belongs to an admin
    // ------------------------------------------------------------------
    if (action === "check") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return new Response(
          JSON.stringify({ isAdmin: false }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const token = authHeader.slice(7);
      const { data: userData, error: userError } = await supabase.auth.getUser(token);

      if (userError || !userData.user) {
        return new Response(
          JSON.stringify({ isAdmin: false }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const isAdmin = userData.user.app_metadata?.is_admin === "true";

      return new Response(
        JSON.stringify({ isAdmin, email: userData.user.email }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "إجراء غير معروف" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "حدث خطأ في الخادم" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
