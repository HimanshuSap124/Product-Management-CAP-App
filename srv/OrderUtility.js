const cds = require('@sap/cds');
const LOGGER = cds.log('warehouse-service');

const { Orders } = cds.entities;
const { Products } = cds.entities;


/*
    Get Order details based on OrderID
    -----------------------------------

    Steps-
    Step 1 - Extract the orderId from the request payload and check if not null.
    Step 2 - Fetch the order from Orders DB.
    Step 3 - Return the Product details.
*/
const getOrderDetails = async (request) => {

    //  Step 1 - Extract the orderId from the request payload and check if not null.
    const { orderId } = request.data;

    if (!orderId) {
        LOGGER.error('Order ID is missing in the request payload');
        return {
            code: 400,
            error: 'Order ID is required'
        }
    }

    //  Step 2 - Fetch the order from Orders DB.
    const order = await cds.run(SELECT.from(Orders).where({ OrderID: orderId }));

    if (order.length === 0) {
        LOGGER.error('Order not found for the given Order ID');
        return {
            code: 404,
            error: 'Order not Found'
        }
    }

    //  Step 3 - Return the Product details.
    LOGGER.info(`Order details fetched successfully for Order ID: ${orderId}`);
    return {
        code: 200,
        message: order
    }
}



/*
    Create new Order
    -----------------------------------

    Steps-
    Step 1 - Extract the orderLocation, quantity, productName from the request payload and check if not null.
    Step 2 - Check if the Product even exist for the given order.
    Step 3 - Check if the Quantity is available or not.
    Step 4 - Create an object of Order and insert into db.
    Step 5 - Now update the available Quantity of the Product in Product DB.
*/

const createNewOrderForProduct = async (request) => {
    //  Step 1 - Extract the orderLocation, quantity, productName from the request payload and check if not null.
    const { orderLocation, quantity, productName } = request.data;

    if (!orderLocation || !quantity || !productName) {
        LOGGER.error('Order location, quantity, and product name are required');
        return {
            code: 400,
            error: 'All fields are required'
        };
    }

    //  Step 2 - Check if the Product even exist for the given order.
    const product = await cds.run(SELECT.from(Products).where({ ProductName: productName }));

    if (product.length === 0) {
        LOGGER.error('Product not found for the given product name');
        return {
            code: 404,
            error: 'Product Not Found'
        };
    }

    //  Step 3 - Check if the Quantity is available or not.
    const availableQuantity = parseInt(product[0].Quantity);

    if(!availableQuantity){
        LOGGER.error('Quantity not available');
        return {
            code: 400,
            error: 'Product Quantity not available'
        };
    }

    if (availableQuantity < parseInt(quantity)) {
        LOGGER.error('Insufficient quantity available');
        return {
            code: 400,
            error: 'Insufficient quantity available'
        };
    }


    //  Step 4 - Create an object of Order and insert into db.
    const productID = await product[0].ProductID ;
    
    const orderDetails = {
        OrderLocation : orderLocation,
        Quantity      : quantity,
        product : {ProductID : productID}
    }

    const placeOrder = await cds.run(INSERT.into(Orders).entries(orderDetails));

    if(!placeOrder) {
        LOGGER.error('Failed to place the order');
        return {
            code: 500,
            error: 'Order placement failed'
        };
    }

    //  Step 5 - Now update the available Quantity of the Product in Product DB.
    const newAvailableQuantity = availableQuantity - parseInt(quantity);

    const updateProductQuantity = await cds.run(UPDATE(Products).set({ Quantity: newAvailableQuantity }).where({ ProductID: product[0].ProductID }));

    if(!updateProductQuantity){
        LOGGER.error('Failed to update product quantity');
        return {
            code: 500,
            error: 'Product quantity update failed'
        };
    }


    LOGGER.info('Product quantity updated successfully');
    return {
        code: 200,
        message: orderDetails,
    };
}



/*
    Cancel Order
    -----------------------------------

    Steps-
    Step 1 - Extract the orderID from the request payload and check if not null.
    Step 2 - Check if the Order even exist for the given order.
    Step 3 - Extract the ProductID from Order Details and search the Product on Products DB.
    Step 4 - Add the Quantity of Product and Quantity of Order and update it on available Product DB.
    Step 5 - Delete the Order from Order DB.

*/

const cancelOrderBasedOnOrderId = async(request) => {
    //  Step 1 - Extract the orderID from the request payload and check if not null.
    const { orderId } = request.data ;

    if (!orderId) {
        LOGGER.error('Order ID is missing');
        throw new Error('Order ID is required');
    }

    //  Step 2 - Check if the Order even exist for the given order.
    const order = await cds.run(SELECT.from(Orders).where({OrderID : orderId}));

    if(order.length === 0){
        LOGGER.error(`No Order found for Order ID - ${orderId}`);
        return {
            code : 404,
            message : 'Order Not Found'
        }
    }

    //  Step 3 - Extract the ProductID from Order Details and search the Product on Products DB.
    const productId = order[0].product_ProductID ;

    const product = await cds.run(SELECT.from(Products).where({ProductID : productId}));

    //  Step 4 - Add the Quantity of Product and Quantity of Order and update it on available Product DB.
    const productQty = product[0].Quantity ;

    const orderQty = order[0].Quantity ;

    const updatedProductQty = parseInt(productQty) + parseInt(orderQty) ;

    const updateProduct = await cds.run(UPDATE.entity(Products).set({Quantity: updatedProductQty}).where({ProductID: productId})) ;

    if(!updateProduct){
        LOGGER.error(`Failed to update product quantity for Product ID - ${productId}`);
        return {
            code: 500,
            message: 'Failed to update product quantity'
        };
    }

    //  Step 5 - Delete the Order from Order DB.
    const deleteOrder = await cds.run(DELETE.from(Orders).where({OrderID: orderId})) ;

    if(!deleteOrder){
        LOGGER.error(`Failed to Cancel the order - ${orderId}`);
        return {
            code : 500,
            message : `Failed to Cancel the Order - ${orderId}`
        }
    }


    LOGGER.info(`Successfully cancelled the order - ${orderId}`);
    return {
        code : 200 ,
        message : `Successfully cancelled the order - ${orderId}`
    }


}

module.exports = { getOrderDetails , createNewOrderForProduct , cancelOrderBasedOnOrderId }