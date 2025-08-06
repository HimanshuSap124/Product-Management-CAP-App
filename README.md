# Getting Started

This is SAP CAPM Project which is Based on Product Management with Order.

## How to use this Project ?

Clone this Project using below command in your SAP BAS Terminal or VSCode Terminal - 
```
git clone https://github.com/HimanshuSap124/Product-Management-CAP-App.git
```

Move inside the Directory - 
```
cd Product-Management-CAP-App
```

Clean Install the npm dependencies -

```
npm ci
```

Run the Application locally - 

```
cds watch
```

## Project Structure ?

It contains these folders and files, following our recommended project layout:

File or Folder | Purpose
---------|----------
`app/` | content for UI frontends goes here
`db/` | your domain models and data go here
`srv/` | your service models and code go here
`package.json` | project metadata and configuration
`readme.md` | this getting started guide


## Next Steps

- Open a new terminal and run `cds watch`
- (in VS Code simply choose _**Terminal** > Run Task > cds watch_)
- Start adding content, for example, a [db/schema.cds](db/schema.cds).


## Learn More

Learn more at https://cap.cloud.sap/docs/get-started/.
