'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {

  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('subscription_plans', [
      {
        // FREE PLAN
        plan_code: 'FREE',
        plan_name: 'Free',
        display_name: 'Free Plan',
        description: 'Perfect for trying out CreatorFlow',
        monthly_price: 0.00,
        yearly_price: 0.00,
        currency: 'USD',
        has_free_trial: false,
        trial_days: 0,

        // Limits
        captions_per_month: 10,
        images_per_month: 10,
        templates_limit: 2,
        team_members: 1,
        api_calls_per_month: 0,

        // Features
        has_advanced_ai: false,
        has_priority_support: false,
        has_analytics_dashboard: false,
        has_bulk_generation: false,
        has_api_access: false,
        has_white_label: false,
        has_custom_domain: false,
        has_export_feature: false,
        has_scheduling: false,
        has_social_media_integration: false,

        allowed_platforms: JSON.stringify(['instagram', 'twitter', 'facebook']),
        allowed_styles: JSON.stringify(['casual', 'professional']),

        allow_overage: false,
        overage_price_per_caption: null,

        is_active: true,
        is_public: true,
        is_popular: false,
        sort_order: 1,

        tagline: 'Get started for free',
        features: JSON.stringify([
          '10 captions per month',
          'Basic AI model (GPT-3.5)',
          '3 social platforms',
          '2 saved templates',
          'Community support'
        ]),
        highlight_color: '#6B7280',

        created_at: new Date(),
        updated_at: new Date()
      },

      {
        // BASIC PLAN
        plan_code: 'BASIC',
        plan_name: 'Basic',
        display_name: 'Basic Plan',
        description: 'For individual creators getting serious',
        monthly_price: 9.99,
        yearly_price: 99.00, // 2 months free
        currency: 'USD',
        has_free_trial: true,
        trial_days: 7,

        // Limits
        captions_per_month: 100,
        images_per_month: 100,
        templates_limit: 10,
        team_members: 1,
        api_calls_per_month: 0,

        // Features
        has_advanced_ai: false,
        has_priority_support: false,
        has_analytics_dashboard: true,
        has_bulk_generation: false,
        has_api_access: false,
        has_white_label: false,
        has_custom_domain: false,
        has_export_feature: true,
        has_scheduling: false,
        has_social_media_integration: false,

        allowed_platforms: JSON.stringify(['instagram', 'twitter', 'facebook', 'linkedin', 'tiktok']),
        allowed_styles: JSON.stringify(['casual', 'professional', 'witty', 'inspirational']),

        allow_overage: true,
        overage_price_per_caption: 0.10,

        is_active: true,
        is_public: true,
        is_popular: false,
        sort_order: 2,

        tagline: 'Perfect for growing creators',
        features: JSON.stringify([
          '100 captions per month',
          'All social platforms',
          '10 saved templates',
          'Analytics dashboard',
          'Export to CSV',
          'Email support',
          '7-day free trial'
        ]),
        highlight_color: '#3B82F6',

        stripe_price_id_monthly: 'price_basic_monthly', // Replace with actual Stripe ID
        stripe_price_id_yearly: 'price_basic_yearly',

        created_at: new Date(),
        updated_at: new Date()
      },

      {
        // PRO PLAN (Most Popular)
        plan_code: 'PRO',
        plan_name: 'Pro',
        display_name: 'Pro Plan',
        description: 'For professional content creators and marketers',
        monthly_price: 29.99,
        yearly_price: 299.00, // ~2 months free
        currency: 'USD',
        has_free_trial: true,
        trial_days: 14,

        // Limits
        captions_per_month: 500,
        images_per_month: 500,
        templates_limit: 50,
        team_members: 3,
        api_calls_per_month: 1000,

        // Features
        has_advanced_ai: true,
        has_priority_support: true,
        has_analytics_dashboard: true,
        has_bulk_generation: true,
        has_api_access: true,
        has_white_label: false,
        has_custom_domain: false,
        has_export_feature: true,
        has_scheduling: true,
        has_social_media_integration: true,

        allowed_platforms: JSON.stringify(['instagram', 'twitter', 'facebook', 'linkedin', 'tiktok']),
        allowed_styles: JSON.stringify(['casual', 'professional', 'witty', 'inspirational', 'storytelling']),

        allow_overage: true,
        overage_price_per_caption: 0.05,

        is_active: true,
        is_public: true,
        is_popular: true, // Most Popular badge
        sort_order: 3,

        tagline: 'Most popular for professionals',
        features: JSON.stringify([
          '500 captions per month',
          'Advanced AI (GPT-4)',
          'All platforms & styles',
          '50 saved templates',
          'Bulk generation (10 at once)',
          'Advanced analytics',
          'Social media integration',
          'Post scheduling',
          'API access (1000 calls/month)',
          'Priority support',
          '3 team members',
          '14-day free trial'
        ]),
        highlight_color: '#8B5CF6',

        stripe_price_id_monthly: 'price_pro_monthly',
        stripe_price_id_yearly: 'price_pro_yearly',

        created_at: new Date(),
        updated_at: new Date()
      },

      {
        // ENTERPRISE PLAN
        plan_code: 'ENTERPRISE',
        plan_name: 'Enterprise',
        display_name: 'Enterprise Plan',
        description: 'For agencies and large teams',
        monthly_price: 99.99,
        yearly_price: 999.00,
        currency: 'USD',
        has_free_trial: true,
        trial_days: 30,

        // Limits
        captions_per_month: 5000,
        images_per_month: 5000,
        templates_limit: 200,
        team_members: 20,
        api_calls_per_month: null, // Unlimited

        // Features
        has_advanced_ai: true,
        has_priority_support: true,
        has_analytics_dashboard: true,
        has_bulk_generation: true,
        has_api_access: true,
        has_white_label: true,
        has_custom_domain: true,
        has_export_feature: true,
        has_scheduling: true,
        has_social_media_integration: true,

        allowed_platforms: JSON.stringify(['instagram', 'twitter', 'facebook', 'linkedin', 'tiktok']),
        allowed_styles: JSON.stringify(['casual', 'professional', 'witty', 'inspirational', 'storytelling']),

        allow_overage: true,
        overage_price_per_caption: 0.02,

        is_active: true,
        is_public: true,
        is_popular: false,
        sort_order: 4,

        tagline: 'Built for teams and agencies',
        features: JSON.stringify([
          '5000 captions per month',
          'Unlimited API access',
          'Advanced AI (GPT-4)',
          '200 saved templates',
          'Unlimited bulk generation',
          'White-label solution',
          'Custom domain',
          'Advanced team management',
          'Up to 20 team members',
          'Dedicated account manager',
          '24/7 priority support',
          'Custom integrations',
          'SLA guarantee',
          '30-day free trial'
        ]),
        highlight_color: '#F59E0B',

        stripe_price_id_monthly: 'price_enterprise_monthly',
        stripe_price_id_yearly: 'price_enterprise_yearly',

        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('subscription_plans', null, {});
  }
};