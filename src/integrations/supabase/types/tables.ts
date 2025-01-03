export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      bookings: {
        Row: {
          car_id: string
          created_at: string
          end_date: string
          id: string
          insurance_cost: number | null
          insurance_option: string | null
          profile_id: string
          start_date: string
          status: string
          total_credits: number
          updated_at: string
        }
        Insert: {
          car_id: string
          created_at?: string
          end_date: string
          id?: string
          insurance_cost?: number | null
          insurance_option?: string | null
          profile_id: string
          start_date: string
          status?: string
          total_credits: number
          updated_at?: string
        }
        Update: {
          car_id?: string
          created_at?: string
          end_date?: string
          id?: string
          insurance_cost?: number | null
          insurance_option?: string | null
          profile_id?: string
          start_date?: string
          status?: string
          total_credits?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      car_availability: {
        Row: {
          car_id: string
          created_at: string
          end_date: string
          id: string
          start_date: string
          updated_at: string
        }
        Insert: {
          car_id: string
          created_at?: string
          end_date: string
          id?: string
          start_date: string
          updated_at?: string
        }
        Update: {
          car_id?: string
          created_at?: string
          end_date?: string
          id?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "car_availability_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          }
        ]
      }
      cars: {
        Row: {
          address: string
          body_style: string | null
          city: string
          created_at: string
          credits: number
          ev_range: number | null
          exterior_color: string | null
          fuel_type: string | null
          id: string
          interior_color: string | null
          make: string
          model: string
          name: string
          odometer: number | null
          profile_id: string
          published: boolean
          seats: number | null
          state: string
          transmission: string | null
          updated_at: string
          vin: string | null
          year: number
          zipcode: string
        }
        Insert: {
          address?: string
          body_style?: string | null
          city: string
          created_at?: string
          credits?: number
          ev_range?: number | null
          exterior_color?: string | null
          fuel_type?: string | null
          id?: string
          interior_color?: string | null
          make: string
          model: string
          name: string
          odometer?: number | null
          profile_id: string
          published?: boolean
          seats?: number | null
          state: string
          transmission?: string | null
          updated_at?: string
          vin?: string | null
          year: number
          zipcode?: string
        }
        Update: {
          address?: string
          body_style?: string | null
          city?: string
          created_at?: string
          credits?: number
          ev_range?: number | null
          exterior_color?: string | null
          fuel_type?: string | null
          id?: string
          interior_color?: string | null
          make?: string
          model?: string
          name?: string
          odometer?: number | null
          profile_id?: string
          published?: boolean
          seats?: number | null
          state?: string
          transmission?: string | null
          updated_at?: string
          vin?: string | null
          year?: number
          zipcode?: string
        }
        Relationships: [
          {
            foreignKeyName: "cars_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          avatar_url: string
          credit_balance: number
          display_name: string
          email_verified: boolean | null
          id: string
          identity_verified: boolean | null
          phone_number: string | null
          plaid_identity_status: string | null
          plaid_identity_verified_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url: string
          credit_balance?: number
          display_name: string
          email_verified?: boolean | null
          id: string
          identity_verified?: boolean | null
          phone_number?: string | null
          plaid_identity_status?: string | null
          plaid_identity_verified_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string
          credit_balance?: number
          display_name?: string
          email_verified?: boolean | null
          id?: string
          identity_verified?: boolean | null
          phone_number?: string | null
          plaid_identity_status?: string | null
          plaid_identity_verified_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      wishlists: {
        Row: {
          car_id: string
          created_at: string
          id: string
          profile_id: string
        }
        Insert: {
          car_id: string
          created_at?: string
          id?: string
          profile_id: string
        }
        Update: {
          car_id?: string
          created_at?: string
          id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "cars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: Record<string, never>
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  auth: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          updated_at: string | null
          deleted_at: string | null
          raw_app_meta_data: Json | null
          raw_user_meta_data: Json | null
          is_super_admin: boolean | null
          role: string | null
          email_confirmed_at: string | null
          phone: string | null
          phone_confirmed_at: string | null
          confirmed_at: string | null
          banned_until: string | null
          reauthentication_token: string | null
          reauthentication_sent_at: string | null
          is_sso_user: boolean
          encrypted_password: string | null
        }
        Insert: {
          id?: string
          email?: string
          created_at?: string
          updated_at?: string | null
          deleted_at?: string | null
          raw_app_meta_data?: Json | null
          raw_user_meta_data?: Json | null
          is_super_admin?: boolean | null
          role?: string | null
          email_confirmed_at?: string | null
          phone?: string | null
          phone_confirmed_at?: string | null
          confirmed_at?: string | null
          banned_until?: string | null
          reauthentication_token?: string | null
          reauthentication_sent_at?: string | null
          is_sso_user?: boolean
          encrypted_password?: string | null
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
          updated_at?: string | null
          deleted_at?: string | null
          raw_app_meta_data?: Json | null
          raw_user_meta_data?: Json | null
          is_super_admin?: boolean | null
          role?: string | null
          email_confirmed_at?: string | null
          phone?: string | null
          phone_confirmed_at?: string | null
          confirmed_at?: string | null
          banned_until?: string | null
          reauthentication_token?: string | null
          reauthentication_sent_at?: string | null
          is_sso_user?: boolean
          encrypted_password?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: Record<string, never>
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}