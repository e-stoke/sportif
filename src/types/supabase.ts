export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      access_control_log: {
        Row: {
          attempt_datetime: string | null
          card_id: string | null
          created_at: string | null
          denial_reason: string | null
          fingerprint_id: string | null
          id: string
          member_id: string | null
          result: Database["public"]["Enums"]["access_result"]
        }
        Insert: {
          attempt_datetime?: string | null
          card_id?: string | null
          created_at?: string | null
          denial_reason?: string | null
          fingerprint_id?: string | null
          id?: string
          member_id?: string | null
          result: Database["public"]["Enums"]["access_result"]
        }
        Update: {
          attempt_datetime?: string | null
          card_id?: string | null
          created_at?: string | null
          denial_reason?: string | null
          fingerprint_id?: string | null
          id?: string
          member_id?: string | null
          result?: Database["public"]["Enums"]["access_result"]
        }
        Relationships: [
          {
            foreignKeyName: "access_control_log_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_log: {
        Row: {
          attendance_date: string
          created_at: string | null
          id: string
          member_id: string
          notes: string | null
          receptionist_id: string | null
          receptionist_override: boolean | null
          sign_in_method: Database["public"]["Enums"]["sign_in_method"]
        }
        Insert: {
          attendance_date?: string
          created_at?: string | null
          id?: string
          member_id: string
          notes?: string | null
          receptionist_id?: string | null
          receptionist_override?: boolean | null
          sign_in_method: Database["public"]["Enums"]["sign_in_method"]
        }
        Update: {
          attendance_date?: string
          created_at?: string | null
          id?: string
          member_id?: string
          notes?: string | null
          receptionist_id?: string | null
          receptionist_override?: boolean | null
          sign_in_method?: Database["public"]["Enums"]["sign_in_method"]
        }
        Relationships: [
          {
            foreignKeyName: "attendance_log_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      court_bookings: {
        Row: {
          booking_date: string
          court_type: Database["public"]["Enums"]["court_type"]
          created_at: string | null
          end_time: string
          id: string
          member_id: string
          start_time: string
          status: Database["public"]["Enums"]["booking_status"]
          updated_at: string | null
        }
        Insert: {
          booking_date: string
          court_type: Database["public"]["Enums"]["court_type"]
          created_at?: string | null
          end_time: string
          id?: string
          member_id: string
          start_time: string
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string | null
        }
        Update: {
          booking_date?: string
          court_type?: Database["public"]["Enums"]["court_type"]
          created_at?: string | null
          end_time?: string
          id?: string
          member_id?: string
          start_time?: string
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "court_bookings_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          card_id: string | null
          company_name: string | null
          created_at: string | null
          email: string
          fingerprint_id: string | null
          id: string
          membership_expiry_date: string
          membership_start_date: string
          membership_type: Database["public"]["Enums"]["membership_type"]
          name: string
          otp_code: string | null
          phone_number: string
          status: Database["public"]["Enums"]["member_status"]
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          card_id?: string | null
          company_name?: string | null
          created_at?: string | null
          email: string
          fingerprint_id?: string | null
          id?: string
          membership_expiry_date: string
          membership_start_date: string
          membership_type: Database["public"]["Enums"]["membership_type"]
          name: string
          otp_code?: string | null
          phone_number: string
          status?: Database["public"]["Enums"]["member_status"]
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          card_id?: string | null
          company_name?: string | null
          created_at?: string | null
          email?: string
          fingerprint_id?: string | null
          id?: string
          membership_expiry_date?: string
          membership_start_date?: string
          membership_type?: Database["public"]["Enums"]["membership_type"]
          name?: string
          otp_code?: string | null
          phone_number?: string
          status?: Database["public"]["Enums"]["member_status"]
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          image: string | null
          name: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          token_identifier: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          image?: string | null
          name?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          token_identifier: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          image?: string | null
          name?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          token_identifier?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      access_result: "Granted" | "Denied"
      booking_status: "Booked" | "Completed" | "Cancelled"
      court_type: "Tennis" | "Squash" | "Gymnasium"
      member_status: "Active" | "Expired" | "Guest"
      membership_type: "Daily" | "Monthly" | "3 Months" | "6 Months" | "Yearly"
      sign_in_method: "OTP" | "Fingerprint" | "Card" | "Face Recognition"
      user_role: "Admin" | "Receptionist" | "Member"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      access_result: ["Granted", "Denied"],
      booking_status: ["Booked", "Completed", "Cancelled"],
      court_type: ["Tennis", "Squash", "Gymnasium"],
      member_status: ["Active", "Expired", "Guest"],
      membership_type: ["Daily", "Monthly", "3 Months", "6 Months", "Yearly"],
      sign_in_method: ["OTP", "Fingerprint", "Card", "Face Recognition"],
      user_role: ["Admin", "Receptionist", "Member"],
    },
  },
} as const
