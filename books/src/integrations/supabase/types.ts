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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      book_assets: {
        Row: {
          format: string
          payload: string
          sha256: string
          sku: string
        }
        ComputedFields: never
        Insert: {
          format: string
          payload: string
          sha256: string
          sku: string
        }
        Update: {
          format?: string
          payload?: string
          sha256?: string
          sku?: string
        }
        Relationships: []
      }
      campaign_ticket_mappings: {
        Row: {
          sku: string | null
          ticket_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          sku?: string | null
          ticket_cents: number
          updated_at?: string
        }
        Update: {
          sku?: string | null
          ticket_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_ticket_mappings_sku_fkey"
            columns: ["sku"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["sku"]
          },
        ]
      }
      campaigns: {
        Row: {
          created_at: string
          goal_cents: number | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goal_cents?: number | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          goal_cents?: number | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          added_at: string
          sku: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          sku: string
          user_id?: string
        }
        Update: {
          added_at?: string
          sku?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_sku_fkey"
            columns: ["sku"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["sku"]
          },
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          key: string
          label: string
          line: string
          position: number
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          key: string
          label: string
          line?: string
          position?: number
          visible?: boolean
        }
        Update: {
          key?: string
          label?: string
          line?: string
          position?: number
          visible?: boolean
        }
        Relationships: []
      }
      download_events: {
        Row: {
          created_at: string
          format: string
          id: string
          order_id: string | null
          sku: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          format: string
          id?: string
          order_id?: string | null
          sku: string
          user_id: string
        }
        Update: {
          created_at?: string
          format?: string
          id?: string
          order_id?: string | null
          sku?: string
          user_id?: string
        }
        Relationships: []
      }
      download_tokens: {
        Row: {
          created_at: string
          expires_at: string
          format: string
          sku: string
          token_hash: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          format: string
          sku: string
          token_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          format?: string
          sku?: string
          token_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_outbox: {
        Row: {
          attempts: number
          body_html: string
          body_text: string
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          last_error: string | null
          next_attempt_at: string
          order_id: string | null
          provider_message_id: string | null
          sent_at: string | null
          status: string
          subject: string
          support_request_id: string | null
          to_email: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          body_html: string
          body_text: string
          created_at?: string
          dedupe_key: string
          id?: string
          kind: string
          last_error?: string | null
          next_attempt_at?: string
          order_id?: string | null
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          support_request_id?: string | null
          to_email: string
        }
        Update: {
          attempts?: number
          body_html?: string
          body_text?: string
          created_at?: string
          dedupe_key?: string
          id?: string
          kind?: string
          last_error?: string | null
          next_attempt_at?: string
          order_id?: string | null
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          support_request_id?: string | null
          to_email?: string
        }
        Relationships: []
      }
      external_checkout_rate_limits: {
        Row: {
          rate_key: string
          request_count: number
          updated_at: string
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          rate_key: string
          request_count?: number
          updated_at?: string
          window_started_at?: string
        }
        Update: {
          rate_key?: string
          request_count?: number
          updated_at?: string
          window_started_at?: string
        }
        Relationships: []
      }
      external_purchases: {
        Row: {
          attribution: NonNullable<Json>
          buyer_ip_hash: string
          buyer_ua_hash: string
          campaign_slug: string
          claimed_at: string | null
          client_ip: string | null
          client_user_agent: string | null
          created_at: string
          ebook_sku: string
          id: string
          idempotency_key: string
          marketing_consent: NonNullable<Json>
          order_id: string
          public_token: string
          source_origin: string
          ticket_cents: number
        }
        ComputedFields: never
        Insert: {
          attribution?: NonNullable<Json>
          buyer_ip_hash?: string
          buyer_ua_hash?: string
          campaign_slug: string
          claimed_at?: string | null
          client_ip?: string | null
          client_user_agent?: string | null
          created_at?: string
          ebook_sku: string
          id?: string
          idempotency_key: string
          marketing_consent?: NonNullable<Json>
          order_id: string
          public_token: string
          source_origin: string
          ticket_cents: number
        }
        Update: {
          attribution?: NonNullable<Json>
          buyer_ip_hash?: string
          buyer_ua_hash?: string
          campaign_slug?: string
          claimed_at?: string | null
          client_ip?: string | null
          client_user_agent?: string | null
          created_at?: string
          ebook_sku?: string
          id?: string
          idempotency_key?: string
          marketing_consent?: NonNullable<Json>
          order_id?: string
          public_token?: string
          source_origin?: string
          ticket_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "external_purchases_campaign_slug_fkey"
            columns: ["campaign_slug"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "external_purchases_ebook_sku_fkey"
            columns: ["ebook_sku"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["sku"]
          },
          {
            foreignKeyName: "external_purchases_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      kit_items: {
        Row: {
          book_sku: string
          kit_sku: string
          position: number
        }
        ComputedFields: never
        Insert: {
          book_sku: string
          kit_sku: string
          position: number
        }
        Update: {
          book_sku?: string
          kit_sku?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "kit_items_book_sku_fkey"
            columns: ["book_sku"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["sku"]
          },
          {
            foreignKeyName: "kit_items_kit_sku_fkey"
            columns: ["kit_sku"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["sku"]
          },
        ]
      }
      library_items: {
        Row: {
          granted_at: string
          order_id: string | null
          order_item_id: string | null
          revoke_reason: string | null
          revoked_at: string | null
          sku: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          order_id?: string | null
          order_item_id?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          sku: string
          user_id: string
        }
        Update: {
          granted_at?: string
          order_id?: string | null
          order_item_id?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          sku?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "library_items_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "library_items_sku_fkey"
            columns: ["sku"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["sku"]
          },
        ]
      }
      merchant_private: {
        Row: {
          id: boolean
          stripe_account_country: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          stripe_account_country?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          stripe_account_country?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      merchant_settings: {
        Row: {
          about: string
          business_country: string
          business_phone: string
          eligible_countries: string[]
          governing_law: string
          id: boolean
          legal_name: string
          privacy_email: string
          registered_address: string
          registration_number: string
          support_email: string
          tax_number: string
          trading_name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string
          business_country?: string
          business_phone?: string
          eligible_countries?: string[]
          governing_law?: string
          id?: boolean
          legal_name?: string
          privacy_email?: string
          registered_address?: string
          registration_number?: string
          support_email?: string
          tax_number?: string
          trading_name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          about?: string
          business_country?: string
          business_phone?: string
          eligible_countries?: string[]
          governing_law?: string
          id?: boolean
          legal_name?: string
          privacy_email?: string
          registered_address?: string
          registration_number?: string
          support_email?: string
          tax_number?: string
          trading_name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          files: NonNullable<Json>
          id: string
          kind: string | null
          licensed_skus: string[]
          order_id: string
          price_cents: number
          refunded_at: string | null
          sku: string
          title: string
        }
        ComputedFields: never
        Insert: {
          files?: NonNullable<Json>
          id?: string
          kind?: string | null
          licensed_skus?: string[]
          order_id: string
          price_cents: number
          refunded_at?: string | null
          sku: string
          title: string
        }
        Update: {
          files?: NonNullable<Json>
          id?: string
          kind?: string | null
          licensed_skus?: string[]
          order_id?: string
          price_cents?: number
          refunded_at?: string | null
          sku?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          billing_country: string | null
          capture_claimed_at: string | null
          card_country: string | null
          channel: string
          checkout_context: NonNullable<Json>
          checkout_expires_at: string | null
          checkout_url: string | null
          consent: NonNullable<Json>
          contract_snapshot: NonNullable<Json>
          country: string | null
          created_at: string
          currency: string
          customer_email: string | null
          dispute_status: string
          failure_reason: string | null
          first_download_at: string | null
          id: string
          idempotency_key: string | null
          livemode: boolean
          needs_review: boolean
          order_number: string | null
          paid_at: string | null
          refunded_cents: number
          review_note: string | null
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          terms_accepted_at: string | null
          terms_snapshot_hash: string | null
          terms_version: string | null
          title_first_downloads: NonNullable<Json>
          total_cents: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billing_country?: string | null
          capture_claimed_at?: string | null
          card_country?: string | null
          channel?: string
          checkout_context?: NonNullable<Json>
          checkout_expires_at?: string | null
          checkout_url?: string | null
          consent?: NonNullable<Json>
          contract_snapshot?: NonNullable<Json>
          country?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          dispute_status?: string
          failure_reason?: string | null
          first_download_at?: string | null
          id?: string
          idempotency_key?: string | null
          livemode?: boolean
          needs_review?: boolean
          order_number?: string | null
          paid_at?: string | null
          refunded_cents?: number
          review_note?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          terms_accepted_at?: string | null
          terms_snapshot_hash?: string | null
          terms_version?: string | null
          title_first_downloads?: NonNullable<Json>
          total_cents: number
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_country?: string | null
          capture_claimed_at?: string | null
          card_country?: string | null
          channel?: string
          checkout_context?: NonNullable<Json>
          checkout_expires_at?: string | null
          checkout_url?: string | null
          consent?: NonNullable<Json>
          contract_snapshot?: NonNullable<Json>
          country?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          dispute_status?: string
          failure_reason?: string | null
          first_download_at?: string | null
          id?: string
          idempotency_key?: string | null
          livemode?: boolean
          needs_review?: boolean
          order_number?: string | null
          paid_at?: string | null
          refunded_cents?: number
          review_note?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          terms_accepted_at?: string | null
          terms_snapshot_hash?: string | null
          terms_version?: string | null
          title_first_downloads?: NonNullable<Json>
          total_cents?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      policies: {
        Row: {
          body: string
          position: number
          slug: string
          summary: string
          title: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          body: string
          position?: number
          slug: string
          summary?: string
          title: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          body?: string
          position?: number
          slug?: string
          summary?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: []
      }
      policy_versions: {
        Row: {
          body: string
          published_at: string
          published_by: string | null
          slug: string
          title: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body: string
          published_at?: string
          published_by?: string | null
          slug: string
          title: string
          version: number
        }
        Update: {
          body?: string
          published_at?: string
          published_by?: string | null
          slug?: string
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "policy_versions_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "policies"
            referencedColumns: ["slug"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          cover_rev: string | null
          created_at: string
          currency: string
          editorial: NonNullable<Json>
          has_back: boolean | null
          has_front: boolean | null
          id: string
          kind: string
          position: number
          price_cents: number
          published: boolean
          sales_enabled: boolean
          sku: string
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          cover_rev?: never
          created_at?: string
          currency?: string
          editorial?: NonNullable<Json>
          has_back?: never
          has_front?: never
          id?: string
          kind: string
          position: number
          price_cents: number
          published?: boolean
          sales_enabled?: boolean
          sku: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          cover_rev?: never
          created_at?: string
          currency?: string
          editorial?: NonNullable<Json>
          has_back?: never
          has_front?: never
          id?: string
          kind?: string
          position?: number
          price_cents?: number
          published?: boolean
          sales_enabled?: boolean
          sku?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      refunds: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string | null
          id: string
          order_id: string
          order_item_ids: string[]
          reason: string
          status: string
          stripe_refund_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          created_by?: string | null
          id?: string
          order_id: string
          order_item_ids?: string[]
          reason?: string
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          id?: string
          order_id?: string
          order_item_ids?: string[]
          reason?: string
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_events: {
        Row: {
          attempts: number
          event_id: string
          last_error: string | null
          livemode: boolean
          object_id: string | null
          order_id: string | null
          processed_at: string | null
          received_at: string
          status: string
          stripe_created: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          event_id: string
          last_error?: string | null
          livemode: boolean
          object_id?: string | null
          order_id?: string | null
          processed_at?: string | null
          received_at?: string
          status?: string
          stripe_created?: string | null
          type: string
        }
        Update: {
          attempts?: number
          event_id?: string
          last_error?: string | null
          livemode?: boolean
          object_id?: string | null
          order_id?: string | null
          processed_at?: string | null
          received_at?: string
          status?: string
          stripe_created?: string | null
          type?: string
        }
        Relationships: []
      }
      support_requests: {
        Row: {
          admin_notes: string
          created_at: string
          email: string
          id: string
          kind: string
          message: string
          name: string
          order_number: string | null
          protocol: string
          statement: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          created_at?: string
          email: string
          id?: string
          kind: string
          message: string
          name: string
          order_number?: string | null
          protocol: string
          statement?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string
          created_at?: string
          email?: string
          id?: string
          kind?: string
          message?: string
          name?: string
          order_number?: string | null
          protocol?: string
          statement?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      tracking_outbox: {
        Row: {
          attempts: number
          created_at: string
          event_kind: string
          external_purchase_id: string
          id: string
          last_error: string | null
          next_attempt_at: string
          provider: string
          provider_response: string | null
          sent_at: string | null
          stable_event_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_kind: string
          external_purchase_id: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          provider: string
          provider_response?: string | null
          sent_at?: string | null
          stable_event_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_kind?: string
          external_purchase_id?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          provider?: string
          provider_response?: string | null
          sent_at?: string | null
          stable_event_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracking_outbox_external_purchase_id_fkey"
            columns: ["external_purchase_id"]
            isOneToOne: false
            referencedRelation: "external_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_order_refund: {
        Args: { p_order_id: string; p_refunded_cents: number }
        Returns: string
      }
      book_asset_manifest: {
        Args: Record<PropertyKey, never>
        Returns: {
          bytes: number
          format: string
          sha256: string
          sku: string
        }[]
      }
      claim_order_capture: { Args: { p_order_id: string }; Returns: string }
      claim_tracking_outbox: {
        Args: { _limit: number }
        Returns: {
          attempts: number
          created_at: string
          event_kind: string
          external_purchase_id: string
          id: string
          last_error: string | null
          next_attempt_at: string
          provider: string
          provider_response: string | null
          sent_at: string | null
          stable_event_id: string
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "tracking_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      consume_external_checkout_rate: {
        Args: { _limit: number; _rate_key: string; _window_seconds: number }
        Returns: boolean
      }
      create_campaign_order: {
        Args: {
          p_attribution: Json
          p_billing_country: string
          p_buyer_id: string
          p_buyer_ip_hash: string
          p_buyer_ua_hash: string
          p_campaign_slug: string
          p_campaign_title: string
          p_card_country: string
          p_checkout_context: Json
          p_client_ip: string
          p_client_user_agent: string
          p_consent: Json
          p_country: string
          p_email: string
          p_idempotency_key: string
          p_marketing_consent: Json
          p_order_id: string
          p_public_token: string
          p_source_origin: string
          p_terms_accepted_at: string
          p_terms_snapshot_hash: string
          p_terms_version: string
          p_ticket_cents: number
        }
        Returns: {
          order: Database["public"]["Tables"]["orders"]["Row"]
          replayed: boolean
        }[]
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      create_order: {
        Args: {
          p_consent: Json
          p_country: string
          p_email: string
          p_idempotency_key: string
          p_items: Json
          p_user_id: string
        }
        Returns: {
          billing_country: string | null
          capture_claimed_at: string | null
          card_country: string | null
          checkout_context: NonNullable<Json>
          checkout_expires_at: string | null
          checkout_url: string | null
          consent: NonNullable<Json>
          contract_snapshot: NonNullable<Json>
          country: string | null
          created_at: string
          currency: string
          customer_email: string | null
          dispute_status: string
          failure_reason: string | null
          first_download_at: string | null
          id: string
          idempotency_key: string | null
          livemode: boolean
          needs_review: boolean
          order_number: string | null
          paid_at: string | null
          refunded_cents: number
          review_note: string | null
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          title_first_downloads: NonNullable<Json>
          total_cents: number
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fulfil_order: {
        Args: {
          p_billing_country: string
          p_card_country: string
          p_order_id: string
          p_payment_intent: string
        }
        Returns: string
      }
      get_book_asset: {
        Args: { p_format: string; p_sku: string }
        Returns: {
          bytes: number
          payload_b64: string
          sha256: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      publish_policy: {
        Args: {
          p_admin: string
          p_body: string
          p_expected_version: number
          p_slug: string
          p_summary: string
          p_title: string
        }
        Returns: number
      }
      put_book_asset: {
        Args: {
          p_format: string
          p_payload_b64: string
          p_sha256: string
          p_sku: string
        }
        Returns: number
      }
      record_download: {
        Args: {
          p_format: string
          p_order: string
          p_sku: string
          p_user: string
        }
        Returns: boolean
      }
      replace_kit_members: {
        Args: { p_kit: string; p_members: string[] }
        Returns: number
      }
      reserve_refund: {
        Args: {
          p_admin: string
          p_item_ids: string[]
          p_order_id: string
          p_reason: string
        }
        Returns: {
          amount_cents: number
          refund_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
