export async function getStatement(paymentModel, from, to, countryCode) {
    if(!from || !to) console.error('Invalid date range provided');
    const accessToken = await getAccessToken()
    const signature = paymentModel.paymentAccount+countryCode+to
    const reqBody = {
        "countryCode": countryCode,
        "accountNumber": paymentModel.paymentAccount,
        "fromDate": from,
        "toDate": to,
        "limit": 1000,
        "reference": "",
        "serial": "",
        "postedDateTime": "",
        "date": "",
        "runningBalance": {
            "currency": "",
            "amount": 0.0
        },
    }
    try {
        const res = await fetch('https://uat.finserve.africa/v3-apis/account-api/v3.0/accounts/fullStatement', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`,
                'signature' : signature,    
            },
            body: JSON.stringify(reqBody)
        })
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();

        return data;

    } catch (error) {
        console.error('Error fetching statement:', error);
        throw new Error('Failed to fetch statement');
    }
}

export async function getBalance(paymentModel, countryCode) {
    const access_token = await getAccessToken()
    const url = process.env.NODE_ENV === 'production' ? `https://uat.finserve.africa/v3-apis/account-api/v3.0/accounts/balances/${countryCode}/${paymentModel.paymentAccount}` : `https://api.finserve.africa/v3-apis/account-api/v3.0/accounts/balances/${countryCode}/${paymentModel.paymentAccount}`;
    const headers = {
        'Authorization' : `Bearer ${access_token}`,
        signature: countryCode + paymentModel.paymentAccount 
    }
    const res = await fetch(url, {headers, method: 'GET'})
    const data = res.json();
    if (data.code != 0) {
        setTimeout( async () => await getBalance(paymentModel), 5000);
    }
    return res.json({ message: data.message, balance: data.balances.filter(value => value.type === 'current') })
}

async function getAccessToken() {
    const headers = {
        'Content-Type': 'application/json',
        'Api-Key': process.env.JENGA_API_KEY
    }
    const url = process.env.NODE_ENV === 'development' ? 'https://uat.finserve.africa/authentication/api/v3/authenticate/merchant' : "https://api.finserve.africa/authentication/api/v3/authenticate/merchant";

    const body = {
        "merchantCode": process.env.MERCHANT_CODE,
        "consumerSecret": process.env.CONSUMER_SECRET
    } 
    const res = await fetch(url, {headers, method: 'POST', body})
    const data = res.json();
    return [data.accessToken, data.expiresIn];
}