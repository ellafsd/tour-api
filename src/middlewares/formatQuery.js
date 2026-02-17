import qs from "qs";


const formatQuery = (req, res, next) => {
    // Access search parameters from the URL
    const queryObject = qs.parse(req.query);
    
    // Remove non-filtering fields (sort, fields, page, limit) from the filter object
    const fields =["sort", "fields", "page", "limit"];
    fields.forEach((el) => delete queryObject[el]);

    // Convert the query parameters object to a string so that string methods can be used
    let queryStr = JSON.stringify(queryObject);

    // Add a $ prefix to all operators - format mongodb wants
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|ne)\b/g, (found) => `$${found}`);

    // Convert the modified query string back into a JavaScript object so it can be used in the MongoDB query
   const parsedQuery = JSON.parse(queryStr);

   // 6) attach the processed query parameters to the request object
   req.formattedQuery = parsedQuery;

   next();
}

export default formatQuery;