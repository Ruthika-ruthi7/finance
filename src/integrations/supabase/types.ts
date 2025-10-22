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
      budget_allocation: {
        Row: {
          allocated_amount: number | null
          budget_id: string
          department: string | null
          financial_year: string | null
          remaining_amount: number | null
          status: string | null
          used_amount: number | null
        }
        Insert: {
          allocated_amount?: number | null
          budget_id: string
          department?: string | null
          financial_year?: string | null
          remaining_amount?: number | null
          status?: string | null
          used_amount?: number | null
        }
        Update: {
          allocated_amount?: number | null
          budget_id?: string
          department?: string | null
          financial_year?: string | null
          remaining_amount?: number | null
          status?: string | null
          used_amount?: number | null
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number | null
          category: string | null
          date: string | null
          department: string | null
          expense_id: string
          payment_status: string | null
          vendor: string | null
        }
        Insert: {
          amount?: number | null
          category?: string | null
          date?: string | null
          department?: string | null
          expense_id: string
          payment_status?: string | null
          vendor?: string | null
        }
        Update: {
          amount?: number | null
          category?: string | null
          date?: string | null
          department?: string | null
          expense_id?: string
          payment_status?: string | null
          vendor?: string | null
        }
        Relationships: []
      }
      operation_maintenance: {
        Row: {
          asset: string | null
          cost: number | null
          department: string | null
          issue_description: string | null
          reported_date: string | null
          request_id: string
          resolved_date: string | null
          status: string | null
        }
        Insert: {
          asset?: string | null
          cost?: number | null
          department?: string | null
          issue_description?: string | null
          reported_date?: string | null
          request_id: string
          resolved_date?: string | null
          status?: string | null
        }
        Update: {
          asset?: string | null
          cost?: number | null
          department?: string | null
          issue_description?: string | null
          reported_date?: string | null
          request_id?: string
          resolved_date?: string | null
          status?: string | null
        }
        Relationships: []
      }
      staff_payroll: {
        Row: {
          allowance: number | null
          base_salary: number | null
          deduction: number | null
          department: string | null
          net_salary: number | null
          payment_date: string | null
          role: string | null
          staff_id: string
          staff_name: string | null
        }
        Insert: {
          allowance?: number | null
          base_salary?: number | null
          deduction?: number | null
          department?: string | null
          net_salary?: number | null
          payment_date?: string | null
          role?: string | null
          staff_id: string
          staff_name?: string | null
        }
        Update: {
          allowance?: number | null
          base_salary?: number | null
          deduction?: number | null
          department?: string | null
          net_salary?: number | null
          payment_date?: string | null
          role?: string | null
          staff_id?: string
          staff_name?: string | null
        }
        Relationships: []
      }
      student_fess: {
        Row: {
          department: string | null
          paid_amount: number | null
          payment_date: string | null
          payment_status: string | null
          pending_amount: number | null
          student_id: number
          student_name: string | null
          total_fee: number | null
          year: number | null
        }
        Insert: {
          department?: string | null
          paid_amount?: number | null
          payment_date?: string | null
          payment_status?: string | null
          pending_amount?: number | null
          student_id: number
          student_name?: string | null
          total_fee?: number | null
          year?: number | null
        }
        Update: {
          department?: string | null
          paid_amount?: number | null
          payment_date?: string | null
          payment_status?: string | null
          pending_amount?: number | null
          student_id?: number
          student_name?: string | null
          total_fee?: number | null
          year?: number | null
        }
        Relationships: []
      }
      vendors: {
        Row: {
          amount_due: number | null
          amount_paid: number | null
          contact_no: number | null
          email: string | null
          service_type: string | null
          total_transactions: number | null
          vendor_id: string
          vendor_name: string | null
        }
        Insert: {
          amount_due?: number | null
          amount_paid?: number | null
          contact_no?: number | null
          email?: string | null
          service_type?: string | null
          total_transactions?: number | null
          vendor_id: string
          vendor_name?: string | null
        }
        Update: {
          amount_due?: number | null
          amount_paid?: number | null
          contact_no?: number | null
          email?: string | null
          service_type?: string | null
          total_transactions?: number | null
          vendor_id?: string
          vendor_name?: string | null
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
      [_ in never]: never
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
    Enums: {},
  },
} as const
