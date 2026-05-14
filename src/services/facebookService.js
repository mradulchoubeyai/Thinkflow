// src/services/facebookService.js

const FB_API_VERSION = 'v19.0';

/**
 * Create Facebook ad campaign
 */
export async function createFBCampaign({ accessToken, adAccountId, name, objective, budget, targeting, creative }) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/act_${adAccountId}/campaigns`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          objective: objective || 'LEAD_GENERATION',
          status: 'PAUSED',
          special_ad_categories: []
        })
      }
    );
    return await response.json();
  } catch (error) {
    console.error('FB Campaign creation error:', error);
    throw error;
  }
}

/**
 * Create ad set with targeting
 */
export async function createAdSet({ accessToken, adAccountId, campaignId, name, budget, targeting, startTime }) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/act_${adAccountId}/adsets`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          campaign_id: campaignId,
          name,
          billing_event: 'IMPRESSIONS',
          optimization_goal: 'LEAD_GENERATION',
          daily_budget: budget * 100, // in cents
          targeting: targeting || {
            geo_locations: { countries: ['IN'] },
            age_min: 18,
            age_max: 65,
          },
          status: 'PAUSED',
          start_time: startTime || new Date().toISOString(),
        })
      }
    );
    return await response.json();
  } catch (error) {
    console.error('FB Ad Set error:', error);
    throw error;
  }
}

/**
 * Create ad creative
 */
export async function createAdCreative({ accessToken, adAccountId, name, pageId, headline, description, message, link, imageUrl }) {
  try {
    const creativeData = {
      name,
      object_story_spec: {
        page_id: pageId,
        link_data: {
          link: link,
          message: message,
          name: headline,
          description: description,
          call_to_action: { type: 'SIGN_UP' },
        }
      }
    };

    if (imageUrl) {
      creativeData.object_story_spec.link_data.picture = imageUrl;
    }

    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/act_${adAccountId}/adcreatives`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(creativeData)
      }
    );
    return await response.json();
  } catch (error) {
    console.error('FB Creative error:', error);
    throw error;
  }
}

/**
 * Create ad
 */
export async function createAd({ accessToken, adAccountId, adsetId, creativeId, name }) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/act_${adAccountId}/ads`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adset_id: adsetId,
          creative: { creative_id: creativeId },
          name,
          status: 'PAUSED',
        })
      }
    );
    return await response.json();
  } catch (error) {
    console.error('FB Ad error:', error);
    throw error;
  }
}

/**
 * Get campaign insights
 */
export async function getCampaignInsights({ accessToken, campaignId }) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/${campaignId}/insights?fields=impressions,clicks,spend,actions,cost_per_action_type`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );
    const data = await response.json();
    return data.data?.[0] || {};
  } catch (error) {
    console.error('FB Insights error:', error);
    throw error;
  }
}

/**
 * Get page list for user
 */
export async function getPages({ accessToken }) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/me/accounts?fields=id,name,access_token`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('FB Pages error:', error);
    throw error;
  }
}

/**
 * Get ad accounts
 */
export async function getAdAccounts({ accessToken }) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/me/adaccounts?fields=id,name,account_status`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('FB Ad Accounts error:', error);
    throw error;
  }
}