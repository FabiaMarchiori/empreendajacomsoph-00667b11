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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      assinaturas: {
        Row: {
          created_at: string | null
          data_expiracao: string | null
          data_inicio: string
          email: string
          id: string
          kiwify_customer_id: string | null
          kiwify_subscription_id: string
          nome_cliente: string | null
          plano: string
          status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string | null
          user_id: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_expiracao?: string | null
          data_inicio?: string
          email: string
          id?: string
          kiwify_customer_id?: string | null
          kiwify_subscription_id: string
          nome_cliente?: string | null
          plano: string
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string | null
          user_id?: string | null
          valor?: number | null
        }
        Update: {
          created_at?: string | null
          data_expiracao?: string | null
          data_inicio?: string
          email?: string
          id?: string
          kiwify_customer_id?: string | null
          kiwify_subscription_id?: string
          nome_cliente?: string | null
          plano?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string | null
          user_id?: string | null
          valor?: number | null
        }
        Relationships: []
      }
      categorias: {
        Row: {
          categoria: string
          created_at: string | null
          id: number
          imagem_url: string | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string | null
          id?: number
          imagem_url?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string | null
          id?: number
          imagem_url?: string | null
        }
        Relationships: []
      }
      clientes_autorizados: {
        Row: {
          created_at: string
          customer_id: string | null
          data_compra: string | null
          email: string
          id: string
          produto_id: string | null
          status_assinatura: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          data_compra?: string | null
          email: string
          id?: string
          produto_id?: string | null
          status_assinatura?: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          data_compra?: string | null
          email?: string
          id?: string
          produto_id?: string | null
          status_assinatura?: string
        }
        Relationships: []
      }
      comunicacoes_transacionais: {
        Row: {
          assinatura_id: string
          attempt_count: number
          attempted_at: string
          created_at: string
          email: string
          error_message: string | null
          id: string
          kiwify_subscription_id: string
          provider: string
          provider_message_id: string | null
          sent_at: string | null
          status: string
          template_id: number
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assinatura_id: string
          attempt_count?: number
          attempted_at?: string
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          kiwify_subscription_id: string
          provider?: string
          provider_message_id?: string | null
          sent_at?: string | null
          status: string
          template_id?: number
          tipo: string
          updated_at?: string
        }
        Update: {
          assinatura_id?: string
          attempt_count?: number
          attempted_at?: string
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          kiwify_subscription_id?: string
          provider?: string
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          template_id?: number
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comunicacoes_transacionais_assinatura_id_fkey"
            columns: ["assinatura_id"]
            isOneToOne: false
            referencedRelation: "assinaturas"
            referencedColumns: ["id"]
          },
        ]
      }
      favoritos: {
        Row: {
          created_at: string
          fornecedor_id: number
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fornecedor_id: number
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          fornecedor_id?: number
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favoritos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      fornecedores: {
        Row: {
          categoria: string | null
          categorias_adicionais: string[]
          codigo_fornecedor: string | null
          created_at: string
          Endereco: string | null
          id: number
          Instagram_url: string | null
          logo_url: string | null
          mockup_url: string | null
          nome_loja: string | null
          Whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          categorias_adicionais?: string[]
          codigo_fornecedor?: string | null
          created_at?: string
          Endereco?: string | null
          id?: number
          Instagram_url?: string | null
          logo_url?: string | null
          mockup_url?: string | null
          nome_loja?: string | null
          Whatsapp?: string | null
        }
        Update: {
          categoria?: string | null
          categorias_adicionais?: string[]
          codigo_fornecedor?: string | null
          created_at?: string
          Endereco?: string | null
          id?: number
          Instagram_url?: string | null
          logo_url?: string | null
          mockup_url?: string | null
          nome_loja?: string | null
          Whatsapp?: string | null
        }
        Relationships: []
      }
      pricing_channels: {
        Row: {
          ativo: boolean
          canal_nome: string
          comissao_pct: number
          created_at: string
          id: string
          imposto_pct: number
          taxa_cartao_pct: number
          taxa_fixa: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          canal_nome: string
          comissao_pct?: number
          created_at?: string
          id?: string
          imposto_pct?: number
          taxa_cartao_pct?: number
          taxa_fixa?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          canal_nome?: string
          comissao_pct?: number
          created_at?: string
          id?: string
          imposto_pct?: number
          taxa_cartao_pct?: number
          taxa_fixa?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pricing_default_channels: {
        Row: {
          ativo: boolean
          canal_nome: string
          comissao_pct_default: number
          created_at: string
          data_referencia: string | null
          id: string
          imposto_pct_sugerido: number
          observacoes: string | null
          taxa_cartao_pct_default: number
          taxa_fixa_default: number
          tipo_canal: string
          updated_at: string
          usa_categoria: boolean
          usa_faixa_preco: boolean
          usa_parcelamento: boolean
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          canal_nome: string
          comissao_pct_default?: number
          created_at?: string
          data_referencia?: string | null
          id?: string
          imposto_pct_sugerido?: number
          observacoes?: string | null
          taxa_cartao_pct_default?: number
          taxa_fixa_default?: number
          tipo_canal?: string
          updated_at?: string
          usa_categoria?: boolean
          usa_faixa_preco?: boolean
          usa_parcelamento?: boolean
        }
        Update: {
          ativo?: boolean
          canal_nome?: string
          comissao_pct_default?: number
          created_at?: string
          data_referencia?: string | null
          id?: string
          imposto_pct_sugerido?: number
          observacoes?: string | null
          taxa_cartao_pct_default?: number
          taxa_fixa_default?: number
          tipo_canal?: string
          updated_at?: string
          usa_categoria?: boolean
          usa_faixa_preco?: boolean
          usa_parcelamento?: boolean
        }
        Relationships: []
      }
      pricing_fixed_costs: {
        Row: {
          created_at: string
          id: string
          nome_custo: string
          updated_at: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome_custo: string
          updated_at?: string
          user_id: string
          valor?: number
        }
        Update: {
          created_at?: string
          id?: string
          nome_custo?: string
          updated_at?: string
          user_id?: string
          valor?: number
        }
        Relationships: []
      }
      pricing_products: {
        Row: {
          created_at: string
          custo_compra: number
          custo_variavel: number
          fornecedor: string | null
          id: string
          nome_produto: string
          observacoes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo_compra?: number
          custo_variavel?: number
          fornecedor?: string | null
          id?: string
          nome_produto: string
          observacoes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custo_compra?: number
          custo_variavel?: number
          fornecedor?: string | null
          id?: string
          nome_produto?: string
          observacoes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pricing_settings: {
        Row: {
          created_at: string
          faturamento_avg: number | null
          id: string
          nome_empresa: string | null
          regime_tributario: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faturamento_avg?: number | null
          id?: string
          nome_empresa?: string | null
          regime_tributario?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          faturamento_avg?: number | null
          id?: string
          nome_empresa?: string | null
          regime_tributario?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pricing_simulations: {
        Row: {
          canal_nome: string
          created_at: string
          custo_compra: number
          custo_total: number
          id: string
          lucro_liquido: number
          margem_desejada: number
          margem_final: number
          nome_produto: string | null
          preco_sugerido: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          canal_nome: string
          created_at?: string
          custo_compra?: number
          custo_total?: number
          id?: string
          lucro_liquido?: number
          margem_desejada?: number
          margem_final?: number
          nome_produto?: string | null
          preco_sugerido?: number
          user_id: string
        }
        Update: {
          canal_nome?: string
          created_at?: string
          custo_compra?: number
          custo_total?: number
          id?: string
          lucro_liquido?: number
          margem_desejada?: number
          margem_final?: number
          nome_produto?: string | null
          preco_sugerido?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          first_name: string | null
          id: string
          is_admin: boolean | null
          last_name: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          is_admin?: boolean | null
          last_name?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_admin?: boolean | null
          last_name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      registration_legal_receipts: {
        Row: {
          adult_18_declared: boolean
          capture_method: string
          email_at_registration: string | null
          id: number
          marketing_opt_in: boolean
          privacy_version: string
          received_at: string
          terms_version: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          adult_18_declared: boolean
          capture_method?: string
          email_at_registration?: string | null
          id?: never
          marketing_opt_in?: boolean
          privacy_version: string
          received_at?: string
          terms_version: string
          user_id: string
        }
        Update: {
          adult_18_declared?: boolean
          capture_method?: string
          email_at_registration?: string | null
          id?: never
          marketing_opt_in?: boolean
          privacy_version?: string
          received_at?: string
          terms_version?: string
          user_id?: string
        }
        Relationships: []
      }
      registration_legal_rollout: {
        Row: {
          effective_at: string
          id: boolean
        }
        ComputedFields: never
        Insert: {
          effective_at?: string
          id?: boolean
        }
        Update: {
          effective_at?: string
          id?: boolean
        }
        Relationships: []
      }
      soph_access_codes: {
        Row: {
          code: string
          created_at: string | null
          email: string
          expires_at: string
          id: string
          is_active: boolean | null
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          is_active?: boolean | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          is_active?: boolean | null
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          evento: string
          id: string
          payload: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          evento: string
          id?: string
          payload: NonNullable<Json>
          status: string
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          evento?: string
          id?: string
          payload?: NonNullable<Json>
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_subscriptions_for_current_user: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_distinct_fornecedores: {
        Args: Record<PropertyKey, never>
        Returns: {
          categoria: string
          created_at: string
          Endereco: string
          id: number
          Instagram_url: string
          logo_url: string
          mockup_url: string
          nome_loja: string
          Whatsapp: string
        }[]
      }
      get_is_admin: { Args: { _user_id: string }; Returns: boolean }
      has_active_subscription: {
        Args: { user_uuid?: string }
        Returns: boolean
      }
      has_erp_access: { Args: { check_user_id?: string }; Returns: boolean }
      has_role: {
        Args: { requested_role: Database["public"]["Enums"]["user_role"] }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      record_registration_legal_choice: {
        Args: {
          p_adult_18_declared: boolean
          p_marketing_opt_in: boolean
          p_terms_accepted: boolean
        }
        Returns: boolean
      }
      registration_legal_status: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      subscription_status:
        | "ativa"
        | "inativa"
        | "cancelada"
        | "expirada"
        | "reembolsada"
      user_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      subscription_status: [
        "ativa",
        "inativa",
        "cancelada",
        "expirada",
        "reembolsada",
      ],
      user_role: ["admin", "user"],
    },
  },
} as const
