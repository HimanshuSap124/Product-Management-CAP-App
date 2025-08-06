namespace LearnProjects.warehouseCapApp.db.schema;

using {
    cuid,
    managed
} from '@sap/cds/common';



entity Products {
    key ProductID   : UUID;
        ProductName : String;
        Quantity    : Integer;
        order       : Composition of many Orders
                          on order.product = $self;
}


entity Orders {
    key OrderID       : UUID;
        OrderLocation : String;
        Quantity      : String;
        product       : Association to one Products;
}
