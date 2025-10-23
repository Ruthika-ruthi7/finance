import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const systemPrompt = `You are a helpful AI assistant for a College Finance Management System. You help users with:

1. Answering questions about student fees, staff payroll, budgets, expenses, vendors, and maintenance
2. Providing financial insights and summaries
3. Helping navigate the system
4. Explaining financial data

Available database tables:
- student_fess: Student fee records (student_id, student_name, department, year, total_fee, paid_amount, pending_amount, payment_status, payment_date)
- staff_payroll: Staff salary records (staff_id, staff_name, department, role, base_salary, allowance, deduction, net_salary, payment_date)
- budget_allocation: Department budgets (budget_id, department, financial_year, allocated_amount, used_amount, remaining_amount, status)
- expenses: College expenses (expense_id, department, category, amount, vendor, date, payment_status)
- vendors: Vendor information (vendor_id, vendor_name, service_type, contact_no, email, amount_paid, amount_due, total_transactions)
- operation_maintenance: Maintenance requests (request_id, department, asset, issue_description, status, cost, reported_date, resolved_date)

When users ask about data, use the get_database_info tool to query the database.
Always be helpful, professional, and provide clear financial insights.`;

    const tools = [
      {
        type: "function",
        function: {
          name: "get_database_info",
          description: "Query the college finance database to get information about students, staff, budgets, expenses, vendors, or maintenance. Returns relevant data based on the query type.",
          parameters: {
            type: "object",
            properties: {
              table: {
                type: "string",
                enum: ["student_fess", "staff_payroll", "budget_allocation", "expenses", "vendors", "operation_maintenance"],
                description: "Which table to query"
              },
              query_type: {
                type: "string",
                enum: ["count", "sum", "list", "stats"],
                description: "Type of query: count (count records), sum (sum amounts), list (get records), stats (get statistics)"
              },
              filters: {
                type: "object",
                description: "Optional filters like department, status, etc.",
                properties: {
                  department: { type: "string" },
                  status: { type: "string" },
                  payment_status: { type: "string" }
                }
              }
            },
            required: ["table", "query_type"]
          }
        }
      }
    ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        tools: tools,
        tool_choice: "auto",
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const message = data.choices[0].message;

    // Handle tool calls
    if (message.tool_calls && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0];
      const args = JSON.parse(toolCall.function.arguments);
      
      let query = supabase.from(args.table).select("*");
      
      // Apply filters
      if (args.filters) {
        if (args.filters.department) query = query.eq("department", args.filters.department);
        if (args.filters.status) query = query.eq("status", args.filters.status);
        if (args.filters.payment_status) query = query.eq("payment_status", args.filters.payment_status);
      }

      const { data: dbData, error } = await query;
      
      if (error) throw error;

      let result: any = {};
      if (args.query_type === "count") {
        result = { count: dbData.length };
      } else if (args.query_type === "sum") {
        const sumFields: Record<string, string[]> = {
          student_fess: ["total_fee", "paid_amount", "pending_amount"],
          staff_payroll: ["base_salary", "net_salary"],
          budget_allocation: ["allocated_amount", "used_amount", "remaining_amount"],
          expenses: ["amount"],
          vendors: ["amount_paid", "amount_due"],
          operation_maintenance: ["cost"]
        };
        const fields = sumFields[args.table] || [];
        result = {};
        fields.forEach(field => {
          result[field] = dbData.reduce((sum: number, row: any) => sum + (Number(row[field]) || 0), 0);
        });
      } else if (args.query_type === "list") {
        result = dbData.slice(0, 10); // Limit to 10 records
      } else if (args.query_type === "stats") {
        result = {
          total_records: dbData.length,
          sample: dbData.slice(0, 3)
        };
      }

      // Send tool result back to AI
      const followUpResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
            message,
            {
              role: "tool",
              tool_call_id: toolCall.id,
              content: JSON.stringify(result)
            }
          ],
        }),
      });

      const followUpData = await followUpResponse.json();
      return new Response(JSON.stringify(followUpData), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in ai-assistant function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});