const cds = require('@sap/cds');
const LOGGER = cds.log('warehouse-service');
const { getProductBasedOnProductId, createNewProduct, updateProductQuantity, deleteProductFromDB } = require('./ProductUtility.js');
const { getOrderDetails , createNewOrderForProduct , cancelOrderBasedOnOrderId } = require('./OrderUtility.js');

const customService = (srv) => {

    //  Get Product Details based on ProductID
    srv.on('getProduct', async (request) => {
        try {
            const response = await getProductBasedOnProductId(request);
            return response;
        }
        catch (error) {
            LOGGER.error(error);
            request.error(error);
        }
    });

    /*  Add Quantity
        --------------------------
        payload - {
            productName : 
            quantity : 
        }
    */
    srv.on('addProduct', async (request) => {
        try {
            const response = await createNewProduct(request);
            return response;
        }
        catch (error) {
            LOGGER.error(error);
            request.error(error);
        }
    });

    /*  Update Quantity
        --------------------------
        payload - {
            productName : 
            quantity : 
        }
    */
    srv.on('updateQuantity', async (request) => {
        try {
            const response = await updateProductQuantity(request);
            return response;
        }
        catch (error) {
            LOGGER.error(error);
            request.error(error);
        }
    });



    /*  Delete Quantity
        --------------------------
        payload - {
            productName : 
        }
    */
    srv.on('deleteProduct', async (request) => {
        try {
            const response = await deleteProductFromDB(request);
            return response;
        }
        catch (error) {
            LOGGER.error(error);
            request.error(error);
        }
    });


    // ---------- Order APIs ----------------
    srv.on('getOrder', async(request)=>{
        try{
            const response = await getOrderDetails(request);
            return response ;
        }
        catch(error){
            LOGGER.error(error);
            request.error(error);
        }
    });


    /*
        Create Order - 
        Payload -
        {
            orderLocation : String, 
            quantity : Integer, 
            productName : String
        }
    */
    srv.on('addOrder', async(request) => {
        try{
            const response = await createNewOrderForProduct(request);
            return response ;
        }
        catch(error){
            LOGGER.error(error);
            request.error(error);
        }
    });


    srv.on('cancelOrder', async(request)=>{
        try{
            const response = await cancelOrderBasedOnOrderId(request);
            return response ;
        }
        catch(error){
            LOGGER.error(error);
            request.error(error);
        }
    });
}

module.exports = customService;