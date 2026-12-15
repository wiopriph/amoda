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
      brands: {
        Row: {
          active: boolean | null
          id: number
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          id?: number
          name: string
          slug: string
        }
        Update: {
          active?: boolean | null
          id?: number
          name?: string
          slug?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          cart_id: string
          id: number
          price_snapshot: number
          product_variant_size_id: number | null
          qty: number
          variant_id: number
        }
        ComputedFields: never
        Insert: {
          cart_id: string
          id?: number
          price_snapshot: number
          product_variant_size_id?: number | null
          qty: number
          variant_id: number
        }
        Update: {
          cart_id?: string
          id?: number
          price_snapshot?: number
          product_variant_size_id?: number | null
          qty?: number
          variant_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_product_variant_size_id_fkey"
            columns: ["product_variant_size_id"]
            isOneToOne: false
            referencedRelation: "product_variant_sizes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      carts: {
        Row: {
          checkout_started_at: string | null
          contact_snapshot: NonNullable<Json>
          created_at: string | null
          expires_at: string | null
          id: string
          meta: NonNullable<Json>
          public_code: string | null
          session_id: string | null
          status: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_started_at?: string | null
          contact_snapshot?: NonNullable<Json>
          created_at?: string | null
          expires_at?: string | null
          id?: string
          meta?: NonNullable<Json>
          public_code?: string | null
          session_id?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          checkout_started_at?: string | null
          contact_snapshot?: NonNullable<Json>
          created_at?: string | null
          expires_at?: string | null
          id?: string
          meta?: NonNullable<Json>
          public_code?: string | null
          session_id?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          active: boolean | null
          created_at: string
          h1_override: string | null
          id: number
          image: string | null
          og_image: string | null
          name: string
          parent_id: number | null
          seo_content: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string
          h1_override?: string | null
          id?: number
          image?: string | null
          og_image?: string | null
          name: string
          parent_id?: number | null
          seo_content?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean | null
          created_at?: string
          h1_override?: string | null
          id?: number
          image?: string | null
          og_image?: string | null
          name?: string
          parent_id?: number | null
          seo_content?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_closure: {
        Row: {
          ancestor_id: number
          depth: number
          descendant_id: number
        }
        ComputedFields: never
        Insert: {
          ancestor_id: number
          depth: number
          descendant_id: number
        }
        Update: {
          ancestor_id?: number
          depth?: number
          descendant_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "category_closure_ancestor_id_fkey"
            columns: ["ancestor_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_closure_descendant_id_fkey"
            columns: ["descendant_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_grants: {
        Row: {
          coupon_id: number
          expires_at: string | null
          granted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: number
          expires_at?: string | null
          granted_at?: string
          user_id: string
        }
        Update: {
          coupon_id?: number
          expires_at?: string | null
          granted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_grants_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_redemptions: {
        Row: {
          coupon_id: number
          created_at: string
          discount: number
          id: number
          order_id: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: number
          created_at?: string
          discount: number
          id?: number
          order_id: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          coupon_id?: number
          created_at?: string
          discount?: number
          id?: number
          order_id?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          discount_type: string
          ends_at: string | null
          id: number
          kind: string
          max_discount: number | null
          max_uses: number | null
          min_subtotal: number | null
          note: string | null
          per_user_limit: number
          starts_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          discount_type: string
          ends_at?: string | null
          id?: number
          kind: string
          max_discount?: number | null
          max_uses?: number | null
          min_subtotal?: number | null
          note?: string | null
          per_user_limit?: number
          starts_at?: string
          value: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          discount_type?: string
          ends_at?: string | null
          id?: number
          kind?: string
          max_discount?: number | null
          max_uses?: number | null
          min_subtotal?: number | null
          note?: string | null
          per_user_limit?: number
          starts_at?: string
          value?: number
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          product_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      home_hero_variants: {
        Row: {
          bullets: string[] | null
          created_at: string
          cta_primary: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_tiktok_live: boolean
          name: string | null
          priority: number
          social_proof: string | null
          subtitle: string | null
          tiktok_subtitle: string | null
          tiktok_title: string | null
          title: string | null
          updated_at: string
          whatsapp_label: string | null
        }
        ComputedFields: never
        Insert: {
          bullets?: string[] | null
          created_at?: string
          cta_primary?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_tiktok_live?: boolean
          name?: string | null
          priority?: number
          social_proof?: string | null
          subtitle?: string | null
          tiktok_subtitle?: string | null
          tiktok_title?: string | null
          title?: string | null
          updated_at?: string
          whatsapp_label?: string | null
        }
        Update: {
          bullets?: string[] | null
          created_at?: string
          cta_primary?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_tiktok_live?: boolean
          name?: string | null
          priority?: number
          social_proof?: string | null
          subtitle?: string | null
          tiktok_subtitle?: string | null
          tiktok_title?: string | null
          title?: string | null
          updated_at?: string
          whatsapp_label?: string | null
        }
        Relationships: []
      }
      offices: {
        Row: {
          active: boolean
          address: string | null
          created_at: string
          description: string | null
          id: number
          location_lat: number | null
          location_lng: number | null
          map_url: string | null
          name: string
          opening_hours: Json | null
          phone: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          created_at?: string
          description?: string | null
          id?: number
          location_lat?: number | null
          location_lng?: number | null
          map_url?: string | null
          name: string
          opening_hours?: Json | null
          phone?: string | null
          slug: string
        }
        Update: {
          active?: boolean
          address?: string | null
          created_at?: string
          description?: string | null
          id?: number
          location_lat?: number | null
          location_lng?: number | null
          map_url?: string | null
          name?: string
          opening_hours?: Json | null
          phone?: string | null
          slug?: string
        }
        Relationships: []
      }
      order_events: {
        Row: {
          created_at: string | null
          id: number
          meta: Json | null
          order_id: number
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          meta?: Json | null
          order_id: number
          type: string
        }
        Update: {
          created_at?: string | null
          id?: number
          meta?: Json | null
          order_id?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: number
          order_id: number
          product_id: number | null
          product_variant_id: number | null
          product_variant_size_id: number | null
          qty: number
          total_price: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          order_id: number
          product_id?: number | null
          product_variant_id?: number | null
          product_variant_size_id?: number | null
          qty?: number
          total_price?: never
          unit_price: number
        }
        Update: {
          id?: number
          order_id?: number
          product_id?: number | null
          product_variant_id?: number | null
          product_variant_size_id?: number | null
          qty?: number
          total_price?: never
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_variant_id_fkey"
            columns: ["product_variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_variant_size_id_fkey"
            columns: ["product_variant_size_id"]
            isOneToOne: false
            referencedRelation: "product_variant_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cart_id: string | null
          coupon_id: number | null
          created_at: string | null
          guest_contact: Json | null
          id: number
          number: string
          payment_status: Database["public"]["Enums"]["payment_status"]
          pickup_office_id: number | null
          status: Database["public"]["Enums"]["order_status"]
          totals: NonNullable<Json>
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cart_id?: string | null
          coupon_id?: number | null
          created_at?: string | null
          guest_contact?: Json | null
          id?: number
          number: string
          payment_status?: Database["public"]["Enums"]["payment_status"]
          pickup_office_id?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          totals: NonNullable<Json>
          user_id?: string | null
        }
        Update: {
          cart_id?: string | null
          coupon_id?: number | null
          created_at?: string | null
          guest_contact?: Json | null
          id?: number
          number?: string
          payment_status?: Database["public"]["Enums"]["payment_status"]
          pickup_office_id?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          totals?: NonNullable<Json>
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pickup_office_id_fkey"
            columns: ["pickup_office_id"]
            isOneToOne: false
            referencedRelation: "offices"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variant_images: {
        Row: {
          alt: string | null
          created_at: string
          id: number
          position: number
          url: string
          variant_id: number
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          id?: number
          position?: number
          url: string
          variant_id: number
        }
        Update: {
          alt?: string | null
          created_at?: string
          id?: number
          position?: number
          url?: string
          variant_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variant_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variant_sizes: {
        Row: {
          created_at: string
          id: number
          ms_code: string | null
          ms_variant_id: string | null
          size: string
          stock: number | null
          variant_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          ms_code?: string | null
          ms_variant_id?: string | null
          size: string
          stock?: number | null
          variant_id: number
        }
        Update: {
          created_at?: string
          id?: number
          ms_code?: string | null
          ms_variant_id?: string | null
          size?: string
          stock?: number | null
          variant_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variant_sizes_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          active: boolean | null
          color: string | null
          created_at: string
          id: number
          price: number
          product_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          color?: string | null
          created_at?: string
          id?: number
          price: number
          product_id: number
          updated_at?: string
        }
        Update: {
          active?: boolean | null
          color?: string | null
          created_at?: string
          id?: number
          price?: number
          product_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean | null
          badges: string[]
          brand_id: number | null
          created_at: string
          description: string | null
          featured: boolean
          id: number
          max_price: number | null
          min_price: number | null
          og_image: string | null
          ms_product_id: string | null
          primary_category_id: number | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          badges?: string[]
          brand_id?: number | null
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: number
          max_price?: number | null
          min_price?: number | null
          og_image?: string | null
          ms_product_id?: string | null
          primary_category_id?: number | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean | null
          badges?: string[]
          brand_id?: number | null
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: number
          max_price?: number | null
          min_price?: number | null
          og_image?: string | null
          ms_product_id?: string | null
          primary_category_id?: number | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_primary_category_id_fkey"
            columns: ["primary_category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          name: string | null
          phone: string | null
          role: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          name?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          created_at: string | null
          id: number
          order_id: number | null
          product_id: number
          rating: number | null
          text: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          order_id?: number | null
          product_id: number
          rating?: number | null
          text?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: number
          order_id?: number | null
          product_id?: number
          rating?: number | null
          text?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_subscribers: {
        Row: {
          created_at: string
          first_name: string | null
          id: string
          is_active: boolean
          last_name: string | null
          telegram_chat_id: number
          telegram_user_id: number
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          last_name?: string | null
          telegram_chat_id: number
          telegram_user_id: number
          updated_at?: string
          username?: string | null
        }
        Update: {
          created_at?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          last_name?: string | null
          telegram_chat_id?: number
          telegram_user_id?: number
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_orders_by_phone: {
        Args: { p_phone: string; p_user_id: string }
        Returns: number
      }
      coupon_check: {
        Args: {
          p_code: string
          p_lock?: boolean
          p_subtotal: number
          p_user_id: string
        }
        Returns: {
          r_coupon_id: number
          r_discount: number
          r_ok: boolean
          r_reason: string
        }[]
      }
      coupon_compute: {
        Args: {
          p_discount_type: string
          p_max_discount: number
          p_subtotal: number
          p_value: number
        }
        Returns: number
      }
      coupon_reserve: {
        Args: {
          p_code: string
          p_order_id: number
          p_subtotal: number
          p_user_id: string
        }
        Returns: {
          r_coupon_id: number
          r_discount: number
          r_ok: boolean
          r_reason: string
        }[]
      }
      gen_order_number: { Args: Record<PropertyKey, never>; Returns: string }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      order_status: "PLACED" | "CONFIRMED" | "DELIVERED" | "CANCELLED"
      payment_status: "UNPAID" | "PAID" | "REFUND_PARTIAL" | "REFUND_FULL"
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
      order_status: ["PLACED", "CONFIRMED", "DELIVERED", "CANCELLED"],
      payment_status: ["UNPAID", "PAID", "REFUND_PARTIAL", "REFUND_FULL"],
    },
  },
} as const
