
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "auditoria": {
                  Row: {
                    "accion": string,"creado_en": string,"cuenta_id": string | null,"detalle": Json | null,"id": string,"registro_id": string | null,"tabla": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"creado_en"?: string,"cuenta_id"?: string | null,"detalle"?: Json | null,"id"?: string,"registro_id"?: string | null,"tabla": string
                  }
                  Update: {
                    "accion"?: string,"creado_en"?: string,"cuenta_id"?: string | null,"detalle"?: Json | null,"id"?: string,"registro_id"?: string | null,"tabla"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "auditoria_cuenta_id_fkey"
      columns: ["cuenta_id"]
isOneToOne: false
      referencedRelation: "cuentas"
      referencedColumns: ["id"]
    }
                  ]
                },"consentimientos": {
                  Row: {
                    "aceptado_en": string,"canal": string,"cuenta_id": string | null,"finalidad": string,"id": string,"retirado_en": string | null,"titular_id": string,"titular_tipo": string,"version_politica": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aceptado_en"?: string,"canal": string,"cuenta_id"?: string | null,"finalidad": string,"id"?: string,"retirado_en"?: string | null,"titular_id": string,"titular_tipo": string,"version_politica": string
                  }
                  Update: {
                    "aceptado_en"?: string,"canal"?: string,"cuenta_id"?: string | null,"finalidad"?: string,"id"?: string,"retirado_en"?: string | null,"titular_id"?: string,"titular_tipo"?: string,"version_politica"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "consentimientos_cuenta_id_fkey"
      columns: ["cuenta_id"]
isOneToOne: false
      referencedRelation: "cuentas"
      referencedColumns: ["id"]
    }
                  ]
                },"cuentas": {
                  Row: {
                    "celular": string | null,"celular_verificado_en": string | null,"creado_en": string,"estado": string,"id": string,"nombre": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "celular"?: string | null,"celular_verificado_en"?: string | null,"creado_en"?: string,"estado"?: string,"id": string,"nombre": string,"tipo": string
                  }
                  Update: {
                    "celular"?: string | null,"celular_verificado_en"?: string | null,"creado_en"?: string,"estado"?: string,"id"?: string,"nombre"?: string,"tipo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"intentos_login": {
                  Row: {
                    "actualizado_en": string,"bloqueado_hasta": string | null,"correo": string,"intentos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"bloqueado_hasta"?: string | null,"correo": string,"intentos"?: number
                  }
                  Update: {
                    "actualizado_en"?: string,"bloqueado_hasta"?: string | null,"correo"?: string,"intentos"?: number
                  }
                  Relationships: [
                    
                  ]
                },"limites_peticiones": {
                  Row: {
                    "clave": string,"conteo": number,"ventana_inicio": string
                  }
                  ComputedFields: never
                  Insert: {
                    "clave": string,"conteo"?: number,"ventana_inicio": string
                  }
                  Update: {
                    "clave"?: string,"conteo"?: number,"ventana_inicio"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "consumir_cuota":
{ Args: { "p_clave": string,"p_limite": number,"p_ventana_segundos": number }; Returns: boolean
                           },
"mi_cuenta":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"mi_tipo":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"registrar_auditoria":
{ Args: { "p_accion": string,"p_detalle"?: Json,"p_registro_id": string,"p_tabla": string }; Returns: undefined
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
