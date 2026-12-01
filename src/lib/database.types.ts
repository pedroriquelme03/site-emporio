// Gerado por scripts/gerar-tipos.mjs a partir de supabase/migrations. Não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      acionamentos: {
        Row: {
          id: string
          nome: string
          slug: string
          explicacao: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          slug: string
          explicacao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nome?: string
          slug?: string
          explicacao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      admins: {
        Row: {
          user_id: string
          email: string
          nome: string | null
          papel: string
          created_at: string
        }
        Insert: {
          user_id: string
          email: string
          nome?: string | null
          papel?: string
          created_at?: string
        }
        Update: {
          user_id?: string
          email?: string
          nome?: string | null
          papel?: string
          created_at?: string
        }
        Relationships: []
      }
      categorias: {
        Row: {
          id: string
          slug: string
          nome: string
          descricao: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          nome: string
          descricao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          nome?: string
          descricao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      config_site: {
        Row: {
          id: string
          chave: string
          valor: string | null
          rotulo: string | null
          ajuda: string | null
          formato: string
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          chave: string
          valor?: string | null
          rotulo?: string | null
          ajuda?: string | null
          formato?: string
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          chave?: string
          valor?: string | null
          rotulo?: string | null
          ajuda?: string | null
          formato?: string
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      fotos: {
        Row: {
          id: string
          entidade_tipo: string
          entidade_id: string
          url: string
          tipo: string
          alt: string
          legenda: string | null
          tecido_utilizado: string | null
          largura: number | null
          altura: number | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          entidade_tipo: string
          entidade_id: string
          url: string
          tipo?: string
          alt?: string
          legenda?: string | null
          tecido_utilizado?: string | null
          largura?: number | null
          altura?: number | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          entidade_tipo?: string
          entidade_id?: string
          url?: string
          tipo?: string
          alt?: string
          legenda?: string | null
          tecido_utilizado?: string | null
          largura?: number | null
          altura?: number | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          produto: string | null
          modelo: string | null
          necessidade: string | null
          medidas: string | null
          cidade: string | null
          nome: string
          whatsapp: string | null
          origem_pagina: string | null
          enviou_whatsapp: boolean
          user_agent: string | null
          utm: Json | null
          ip_hash: string | null
          status: string
          observacoes: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          produto?: string | null
          modelo?: string | null
          necessidade?: string | null
          medidas?: string | null
          cidade?: string | null
          nome: string
          whatsapp?: string | null
          origem_pagina?: string | null
          enviou_whatsapp?: boolean
          user_agent?: string | null
          utm?: Json | null
          ip_hash?: string | null
          status?: string
          observacoes?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          produto?: string | null
          modelo?: string | null
          necessidade?: string | null
          medidas?: string | null
          cidade?: string | null
          nome?: string
          whatsapp?: string | null
          origem_pagina?: string | null
          enviou_whatsapp?: boolean
          user_agent?: string | null
          utm?: Json | null
          ip_hash?: string | null
          status?: string
          observacoes?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      modelo_acionamentos: {
        Row: {
          id: string
          modelo_id: string
          acionamento_id: string
          observacao: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          modelo_id: string
          acionamento_id: string
          observacao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          modelo_id?: string
          acionamento_id?: string
          observacao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      modelo_tecidos: {
        Row: {
          id: string
          modelo_id: string
          tecido_id: string
          observacao: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          modelo_id: string
          tecido_id: string
          observacao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          modelo_id?: string
          tecido_id?: string
          observacao?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      modelos: {
        Row: {
          id: string
          categoria_id: string
          nome: string
          slug: string
          descricao_curta: string | null
          descricao: string | null
          acabamentos: string | null
          foto_capa: string | null
          destaque: boolean
          seo_title: string | null
          seo_description: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          categoria_id: string
          nome: string
          slug: string
          descricao_curta?: string | null
          descricao?: string | null
          acabamentos?: string | null
          foto_capa?: string | null
          destaque?: boolean
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          categoria_id?: string
          nome?: string
          slug?: string
          descricao_curta?: string | null
          descricao?: string | null
          acabamentos?: string | null
          foto_capa?: string | null
          destaque?: boolean
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      pecas: {
        Row: {
          id: string
          categoria_id: string
          nome: string
          slug: string
          descricao: string | null
          dimensoes: string | null
          status: string
          tipo: string
          grupo: string | null
          fornecedor_interno: string | null
          destaque: boolean
          seo_title: string | null
          seo_description: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          categoria_id: string
          nome: string
          slug: string
          descricao?: string | null
          dimensoes?: string | null
          status?: string
          tipo?: string
          grupo?: string | null
          fornecedor_interno?: string | null
          destaque?: boolean
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          categoria_id?: string
          nome?: string
          slug?: string
          descricao?: string | null
          dimensoes?: string | null
          status?: string
          tipo?: string
          grupo?: string | null
          fornecedor_interno?: string | null
          destaque?: boolean
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          id: string
          titulo: string
          slug: string
          resumo: string | null
          conteudo: string | null
          capa: string | null
          capa_alt: string | null
          autor: string | null
          publicado_em: string | null
          seo_title: string | null
          seo_description: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          titulo: string
          slug: string
          resumo?: string | null
          conteudo?: string | null
          capa?: string | null
          capa_alt?: string | null
          autor?: string | null
          publicado_em?: string | null
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          titulo?: string
          slug?: string
          resumo?: string | null
          conteudo?: string | null
          capa?: string | null
          capa_alt?: string | null
          autor?: string | null
          publicado_em?: string | null
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      servicos: {
        Row: {
          id: string
          nome: string
          slug: string
          descricao_curta: string | null
          descricao: string | null
          foto: string | null
          seo_title: string | null
          seo_description: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          slug: string
          descricao_curta?: string | null
          descricao?: string | null
          foto?: string | null
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nome?: string
          slug?: string
          descricao_curta?: string | null
          descricao?: string | null
          foto?: string | null
          seo_title?: string | null
          seo_description?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      tecidos: {
        Row: {
          id: string
          nome: string
          slug: string
          explicacao: string | null
          icone: string | null
          ativo: boolean
          ordem: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          slug: string
          explicacao?: string | null
          icone?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nome?: string
          slug?: string
          explicacao?: string | null
          icone?: string | null
          ativo?: boolean
          ordem?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      pecas_publicas: {
        Row: {
          id: string | null
          categoria_id: string | null
          categoria_slug: string | null
          nome: string | null
          slug: string | null
          descricao: string | null
          dimensoes: string | null
          tipo: string | null
          grupo: string | null
          destaque: boolean | null
          seo_title: string | null
          seo_description: string | null
          ordem: number | null
          created_at: string | null
          updated_at: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_equipe: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      marcar_lead_whatsapp: {
        Args: {
          p_id: string
        }
        Returns: undefined
      }
      registrar_lead: {
        Args: {
          p_nome: string
          p_produto: string
          p_modelo: string
          p_necessidade: string
          p_medidas: string
          p_cidade: string
          p_origem_pagina: string
          p_user_agent: string
          p_utm: Json
          p_ip_hash: string
        }
        Returns: string
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

type Publico = Database["public"]
export type Tabela<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Row"]
export type NovaLinha<T extends keyof Publico["Tables"]> = Publico["Tables"][T]["Insert"]
export type Visao<T extends keyof Publico["Views"]> = Publico["Views"][T]["Row"]
