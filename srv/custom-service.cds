using {LearnProjects.warehouseCapApp.db.schema} from '../db/Schema';

service customService @(path: '/product-api') {

    //  To Get all the Product Details
    entity ProductDetails as projection on schema.Products;

    //  To Get all the Order Details
    entity OrderDetails as projection on schema.Orders;

    //  Defining the Type of Response which below APIs will return
    type ResponseData {
        code  : Int64;
        message : String;
    }

    //  Product Endpoints ----
    function getProduct(productID : String) returns ResponseData ;

    action addProduct(productName : String, quantity : Integer) returns ResponseData ;

    action updateQuantity(productName : String, quantity : Integer) returns ResponseData ;

    action deleteProduct(productName : String) returns ResponseData;

    //  Order Endpoints -----
    function getOrder(orderId : String) returns ResponseData;

    action addOrder(orderLocation : String, quantity : Integer, productName : String) returns ResponseData;

    action cancelOrder(orderId : String) returns ResponseData ;


}
