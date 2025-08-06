const cds = require('@sap/cds');
const LOGGER = cds.log('warehouse-service');

const {Products} = cds.entities;

/*
    Get Product Based on ProductID
    -----------------------------------

    Steps-
    Step 1 - Extract the productId from the request payload and check if not null.
    Step 2 - Fetch the product from Products DB.
    Step 3 - Return the Product details.
*/

const getProductBasedOnProductId = async (request) => {

    //  Step 1 - Extract the productId from the request payload and check if not null.
    const { productID } = request.data ;

    if(!productID){
        LOGGER.error('Product ID is missing in the request.');
        return {
            code : 400,
            message : `Invalid Payload`
        }
    }

    //  Step 2 - Fetch the product from Products DB.
    const product = await cds.run(SELECT.from(Products).where({ProductID : productID}));

    if(product.length == 0){
        LOGGER.error('Product not found for the given Product ID.');
        return {
            code : 404,
            message : `Product not found`
        }
    }
    
    //  Step 3 - Return the Product details.
    LOGGER.info('Product Details are sent through Response.');
    return {
        status : 200,
        message : product
    }

}



/*
    Add new Product on DB
    -----------------------------------

    Steps-
    Step 1 - Extract the ProductName and Quantity from the request payload and check if not null.
    Step 2 - Check if Product already exist or not.
    Step 3 - Create Object of New Product and Insert into DB.
*/

const createNewProduct = async (request) => {

    //  Step 1 - Extract the ProductName and Quantity from the request payload and check if not null.
    const { productName, quantity } = request.data ;

    if(!productName || !quantity){
        LOGGER.error('Invalid Payload - ProductName and Quantity are required');
        return {
            code : 400,
            message : `Invalid Payload`
        }
    }

    //  Step 2 - Check if Product already exist or not.
    const product = await cds.run(SELECT.from(Products).where({ProductName : productName}));

    if(product.length > 0){
        LOGGER.error(`Product ${productName} already exists`);
        return {
            code: 409,
            message: `Product ${productName} already exists`
        };
    }

    // Step 3 - Create Object of New Product and Insert into DB.
    const newProduct = { 
        ProductName : productName, 
        Quantity : quantity 
    };

    await cds.run(INSERT.into(Products).entries(newProduct));
    
    LOGGER.info(`Product ${productName} created successfully`);

    return {
        code : 201,
        message : `Created new Product ${productName}`
    }
}


/*
    Update Product Quantity on DB
    -----------------------------------

    Steps-
    Step 1 - Extract the ProductName and Quantity from the request payload and check if not null.
    Step 2 - Check if Product even exist or not.
    Step 3 - Update the Quantity of the product in the database
*/

const updateProductQuantity = async (request) => {
    //  Step 1 - Extract the ProductName and Quantity from the request payload and check if not null.
    const {productName, quantity } = request.data ;

    if(!productName || !quantity){
        LOGGER.info('Invalid Payload - Missing productName or quantity');
        return {
            code: 400,
            message: `Invalid Payload`
        }
    }

    //  Step 2 - Check if Product even exist or not.
    const product = await cds.run(SELECT.from(Products).where({ProductName : productName})) ;

    if(product.length === 0) {
        LOGGER.info(`Product ${productName} does not exist`);
        return {
            code: 404,
            message: `Product ${productName} not found`
        };
    }

    //  Step 3 - Update the Quantity of the product in the database
    let updateProduct = await cds.run(UPDATE.entity(Products).set({ Quantity : quantity }).where({ ProductName: productName }));

    if(!updateProduct){
        LOGGER.error('Failed to Update product quantity');
        return {
            code: 500,
            message: `Failed to update quantity for product ${productName}`
        }
    }

    LOGGER.info(`Successfully updated quantity for product ${productName}`);
    return{
        code: 203,
        message: `Successfully updated quantity for product ${productName}`
    }
}



/*
    Delete Product from DB
    -----------------------------------

    Steps-
    Step 1 - Extract the ProductName from the request payload and check if not null.
    Step 2 - Check if Product even exist or not.
    Step 3 - Deleted the Product from the database.
*/

const deleteProductFromDB = async(request) => {
    //  Step 1 - Extract the ProductName from the request payload and check if not null.
    const { productName } = request.data; 
    
    if (!productName) { 
        LOGGER.error('Product name is required');
        return { 
            code: 400, 
            message: 'ProductName and Quantity must be provided'
        };
    } 

    //  Step 2 - Check if Product even exist or not.
    const product = await cds.run(SELECT.from(Products).where({ ProductName: productName }));

    if(product.length === 0){
        LOGGER.error('Product does not exist');
        return {
            code: 404,
            message: `Product ${productName} not found`
        };  
    }

    //  Step 3 - Deleted the Product from the database.
    const deleteProduct = await cds.run(DELETE.from(Products).where({ ProductName: productName }));

    if(!deleteProduct){
        LOGGER.error('Failed to delete product from the database');
        return {
            code: 500, 
            message: 'Internal server error while deleting the product'
        }
    }

    LOGGER.info(`Product ${productName} deleted from the database successfully`);
    return {
        code: 200, 
        message: `Product ${productName} deleted successfully`
    }


}



module.exports = {getProductBasedOnProductId, createNewProduct, updateProductQuantity, deleteProductFromDB}