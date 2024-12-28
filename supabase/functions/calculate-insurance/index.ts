import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { carDetails, days } = await req.json();
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an insurance cost calculator. Return only a number representing the daily insurance cost in USD.'
          },
          {
            role: 'user',
            content: `Calculate daily insurance cost for: ${carDetails.year} ${carDetails.make} ${carDetails.model}, body style: ${carDetails.bodyStyle}. The rental duration is ${days} days.`
          }
        ],
      }),
    });

    const data = await response.json();
    const dailyCost = parseFloat(data.choices[0].message.content.match(/\d+/)[0]);
    const totalCost = dailyCost * days;

    return new Response(
      JSON.stringify({ dailyCost, totalCost }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});