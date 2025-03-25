
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { imageUrl, expectedLicensePlate, userId } = await req.json()
    
    if (!imageUrl || !expectedLicensePlate || !userId) {
      return new Response(
        JSON.stringify({ 
          isValid: false, 
          message: "Missing required information" 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Initialize Supabase client
    const supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!)
    
    // Get user profile information to check name match
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', userId)
      .single()
    
    if (profileError || !profile) {
      console.error("Error fetching user profile:", profileError)
      return new Response(
        JSON.stringify({ 
          isValid: false, 
          message: "Could not verify user information" 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const userName = profile.display_name

    // Call OpenAI to extract information from registration document
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a document processing assistant that extracts information from vehicle registration documents. 
            Extract the following information:
            1. License plate number
            2. Registered owner's name
            3. Expiration date (in YYYY-MM-DD format)
            4. Registration status (valid/expired)
            
            Format your response as a JSON object with these fields.`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Extract the vehicle registration information from this image. Expected license plate: ${expectedLicensePlate}, Expected owner name: ${userName}`
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" }
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI API error:', errorText)
      throw new Error('Failed to extract registration information')
    }

    const data = await response.json()
    const extractedInfo = JSON.parse(data.choices[0].message.content)
    console.log("Extracted registration info:", extractedInfo)

    // Validate the extracted information
    const licensePlateMatch = extractedInfo.license_plate?.toUpperCase().trim() === expectedLicensePlate.toUpperCase().trim()
    
    // Check if the extracted name contains the user's name (more flexible matching)
    const nameMatch = extractedInfo.owner_name && 
                      (extractedInfo.owner_name.toLowerCase().includes(userName.toLowerCase()) || 
                       userName.toLowerCase().includes(extractedInfo.owner_name.toLowerCase()))
    
    // Check if registration is expired
    let isExpired = false
    if (extractedInfo.expiration_date) {
      try {
        const expirationDate = new Date(extractedInfo.expiration_date)
        isExpired = isAfter(new Date(), expirationDate)
      } catch (err) {
        console.error("Error parsing date:", err)
        isExpired = true // Assume expired if we can't parse the date
      }
    } else if (extractedInfo.registration_status === "expired") {
      isExpired = true
    }

    // Determine validation result
    let validationResult = {
      isValid: licensePlateMatch && nameMatch && !isExpired,
      message: "",
      details: {
        licensePlateMatch,
        nameMatch,
        isExpired
      }
    }

    // Generate appropriate error message
    if (!validationResult.isValid) {
      if (!licensePlateMatch) {
        validationResult.message = "The license plate on the registration doesn't match what you entered."
      } else if (!nameMatch) {
        validationResult.message = "The name on the registration doesn't match your account name."
      } else if (isExpired) {
        validationResult.message = "The registration appears to be expired. Please upload a current registration."
      } else {
        validationResult.message = "Unable to verify registration information. Please try again with a clearer image."
      }
    }

    return new Response(
      JSON.stringify(validationResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ 
        isValid: false, 
        message: error.message || "An unexpected error occurred" 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
