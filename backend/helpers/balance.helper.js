import { getBalance, getStatement } from '../utils/jenga.api.js';
const TIME_OUT = 5000; // 5 seconds

export async function getBalanceForTenant(paymentModel) {
//get balance based on payment option by timoout
 setTimeout(() => {
    refreshBankToken(paymentModel);
 }, TIME_OUT);
 switch (paymentModel.paymentOption) {
    case 'EquityBank':
      return getEquityBalance(paymentModel);
    case 'CoopSacco':
      return getCoopSaccoBalance(paymentModel);
    default:
      throw new Error("Unsupported provider");
  }  
}

export async function getStatementForTenant(paymentModel) {
  setTimeout(() => {
    refreshBankToken(paymentModel);
  }, TIME_OUT);
  switch (paymentModel.paymentOption) {
    case 'EquityBank':
      return await getEquityStatement(paymentModel);
    default:
      throw new Error("Unsupported provider for statements");
  }
}

async function getEquityBalance(model) {
  return await getBalance(model, 'KE');
}

async function getEquityStatement(model) {
  return await getStatement(model, '2023-01-01', '2023-12-31', 'KE');
}

async function getCoopSaccoBalance(model) {
  const headers = {
    Authorization: `Bearer ${model.accessToken}`,
    'X-API-Key': model.apiKey,
  };

  const res = await axios.get(`${model.apiBaseUrl}/accounts/${model.paymentAccount}/balance`, {
    headers,
  });

  return res.data;
}


async function refreshBankToken(model) {
  const { data } = await axios.post(`${model.apiBaseUrl}/oauth/token`, {
    client_id: model.apiKey,
    client_secret: model.apiSecret,
    grant_type: 'client_credentials',
  });

  // Update the token in DB
  await prisma.paymentModel.update({
    where: { paymentMID: model.paymentMID },
    data: {
      accessToken: data.access_token,
      tokenExpiry: new Date(Date.now() + data.expires_in * 1000),
    },
  });

  return data.access_token;
}
