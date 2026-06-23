class APIUtils {

    constructor(apiContext, loginPayload) {
        this.apiContext = apiContext;
        this.loginPayload = loginPayload;
    }

    async getToken() {
        const loginResponse = await this.apiContext.post('https://rahulshettyacademy.com/api/ecom/auth/login', {
                data: this.loginPayload
        })
        const loginResponseJson = await loginResponse.json();
        const token = loginResponseJson.token;
        return token;
    }

    async createOrder(createOrderPayload) {

        let response = {};
        response.token = await this.getToken();

        const createOrderResponse = await this.apiContext.post('https://rahulshettyacademy.com/api/ecom/order/create-order', {
            headers: {
                'Authorization': response.token,
                'Content-Type': 'application/json'
            },
            data: createOrderPayload,
        })
        const createOrderResponseJson = await createOrderResponse.json();
        const orderId = createOrderResponseJson.orders[0];
        response.orderId = orderId;
        return response;
    }
}

module.exports = { APIUtils };
