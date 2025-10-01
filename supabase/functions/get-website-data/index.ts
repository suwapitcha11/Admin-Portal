import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey, X-API-Key",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface RequestParams {
  apiKey: string;
  contentType: string;
  filters?: any;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const apiKey = req.headers.get("X-API-Key");
    
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API Key is required" }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const { data: website, error: websiteError } = await supabase
      .from("websites")
      .select("id, name, status")
      .eq("api_key", apiKey)
      .eq("status", "active")
      .maybeSingle();

    if (websiteError || !website) {
      await supabase.from("api_logs").insert({
        website_id: null,
        endpoint: "/get-website-data",
        method: req.method,
        ip_address: req.headers.get("x-forwarded-for") || "unknown",
        user_agent: req.headers.get("user-agent") || "unknown",
      });

      return new Response(
        JSON.stringify({ error: "Invalid API Key" }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const url = new URL(req.url);
    const contentType = url.searchParams.get("type");
    const category = url.searchParams.get("category");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const activeOnly = url.searchParams.get("active") === "true";

    let data: any = null;
    let error: any = null;

    switch (contentType) {
      case "settings":
        ({ data, error } = await supabase
          .from("website_settings")
          .select("*")
          .eq("website_id", website.id)
          .maybeSingle());
        break;

      case "services":
        let servicesQuery = supabase
          .from("services")
          .select("*")
          .eq("website_id", website.id)
          .order("order_index");
        
        if (activeOnly) {
          servicesQuery = servicesQuery.eq("is_active", true);
        }
        
        ({ data, error } = await servicesQuery.limit(limit));
        break;

      case "products":
        let productsQuery = supabase
          .from("products")
          .select("*")
          .eq("website_id", website.id)
          .order("created_at", { ascending: false });
        
        if (activeOnly) {
          productsQuery = productsQuery.eq("is_active", true);
        }
        if (category) {
          productsQuery = productsQuery.eq("category", category);
        }
        
        ({ data, error } = await productsQuery.limit(limit));
        break;

      case "articles":
        let articlesQuery = supabase
          .from("articles")
          .select("*")
          .eq("website_id", website.id)
          .order("created_at", { ascending: false });
        
        if (activeOnly) {
          articlesQuery = articlesQuery.eq("is_published", true);
        }
        if (category) {
          articlesQuery = articlesQuery.eq("category", category);
        }
        
        ({ data, error } = await articlesQuery.limit(limit));
        break;

      case "galleries":
        let galleriesQuery = supabase
          .from("galleries")
          .select("*")
          .eq("website_id", website.id)
          .order("created_at", { ascending: false });
        
        if (activeOnly) {
          galleriesQuery = galleriesQuery.eq("is_active", true);
        }
        if (category) {
          galleriesQuery = galleriesQuery.eq("category", category);
        }
        
        ({ data, error } = await galleriesQuery.limit(limit));
        break;

      case "testimonials":
        let testimonialsQuery = supabase
          .from("testimonials")
          .select("*")
          .eq("website_id", website.id)
          .order("created_at", { ascending: false });
        
        if (activeOnly) {
          testimonialsQuery = testimonialsQuery.eq("is_active", true);
        }
        
        ({ data, error } = await testimonialsQuery.limit(limit));
        break;

      case "team":
        let teamQuery = supabase
          .from("team_members")
          .select("*")
          .eq("website_id", website.id)
          .order("order_index");
        
        if (activeOnly) {
          teamQuery = teamQuery.eq("is_active", true);
        }
        
        ({ data, error } = await teamQuery.limit(limit));
        break;

      case "faqs":
        let faqsQuery = supabase
          .from("faqs")
          .select("*")
          .eq("website_id", website.id)
          .order("order_index");
        
        if (activeOnly) {
          faqsQuery = faqsQuery.eq("is_active", true);
        }
        if (category) {
          faqsQuery = faqsQuery.eq("category", category);
        }
        
        ({ data, error } = await faqsQuery.limit(limit));
        break;

      default:
        return new Response(
          JSON.stringify({ 
            error: "Invalid content type",
            availableTypes: ["settings", "services", "products", "articles", "galleries", "testimonials", "team", "faqs"]
          }),
          {
            status: 400,
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
            },
          }
        );
    }

    await supabase.from("api_logs").insert({
      website_id: website.id,
      endpoint: `/get-website-data?type=${contentType}`,
      method: req.method,
      ip_address: req.headers.get("x-forwarded-for") || "unknown",
      user_agent: req.headers.get("user-agent") || "unknown",
    });

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});