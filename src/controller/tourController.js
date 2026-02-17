import Tour from "../model/tourModel.js";
import APIFeatures from "../utils/apiFeatures.js";
import { NotFound } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";


export const getAllTours = catchAsync(async (req, res) => { 
    const features = new APIFeatures(Tour.find(), req.query, req.formattedQuery)
      .filter()
      .sort()
      .select()
      .pagination();

    // run the query
    const tours = await features.query;

    // Send Response
    res.json({
      message: "Tour data listed successfully.",
      results: tours.length,
      tours: tours,
    });

});


export const getTour = catchAsync(async (req, res) => {
    const id = req.params.id;
    const tour = await Tour.findOne({ id });

    if (!tour) {
        throw new NotFound("Tour not found");
    }
    res.status(200).json({ message: "Tour retrieved successfully", tour });
});


export const createTour = catchAsync(async (req, res) => {
    //data in Request body
    const body = req.body;

    //Save new tour in database
    const newTour = await Tour.create(body);

    res.status(201).json({
      message: "New tour created",
      data: newTour,
    });
});


export const updateTour = catchAsync(async (req, res) => {
     const id = req.params.id;
     const tour = await Tour.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

     if (!tour) {
        throw new NotFound("Tour not found");
    }
     res.status(200).json({ message: "Tour updated", data: tour });
});


export const deleteTour = catchAsync(async (req, res) => {
    const id = req.params.id;
    const tour = await Tour.findByIdAndDelete(id);

    if (!tour) {
      throw new NotFound("Tour not found");
    }
    res.status(204).send();
});


// The middleware defines the query parameters appended to the URL to retrieve the top tours.
export const aliasTopTours = (req, res, next) => {
  req.query.sort = "-ratingsAverage,-ratingsQuantity";
  req.query.field = "name,price,imageCover,summary,ratingsAverage,ratingsQuantity";
  req.query.limit = "5";

  next();
};


// Function that calculates statistics for the admin panel.
export const getTourStats = catchAsync(async (req, res) => {
    const stats = await Tour.aggregate([
      // 1. Filter tours with a rating of 4 or higher
      {
        $match: {
          ratingsAverage: { $gte: 4.8 },
        },
      },

      // 2. Group tours by difficulty and calculate the average values
      {
        $group: {
          _id: "$difficulty",
          count: { $sum: 1 },
          avgRating: { $avg: "$ratingsAverage" },
          avgPrice: { $avg: "$price" },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
        },
      },

      // 3. Sort the grouped data by difficulty level
      {
        $sort: {
          _id: 1,
        },
      },
    ]);
    res.status(200).json({
      message: "Report generated successfully.",
      stats,
    });
});


// Function that reports the monthly plan for one year.
export const getMonthyPlan = catchAsync(async (req, res) => {
    
    const year = req.params.year;

    const monthlyPlan = await Tour.aggregate([
      {
        $unwind: {
          path: "$startDates",
        },
      },
      {
        $match: {
          startDates: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: {
            $month: "$startDates",
          },
          count: {
            $sum: 1,
          },
          tours: {
            $push: "$name",
          },
        },
      },
      {
        $addFields: {
          month: "$_id",
        },
      },
      {
        $project: {
          _id: 0,
        },
      },
      {
        $sort: {
          month: 1,
        },
      },
    ]);
    res.status(200).json({ message: "Monthly plan generated successfully.", monthlyPlan });
  });
