import mongoose from "mongoose";
import validator from "validator";

const tourSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, "A tour must have a name"], unique: true,
      //validate: [ (val) => validator.isAlphanumeric(val, "en-US", { ignore: " " }), "Tour name cannot contain special characters"]
    },

    duration: { type: Number, required: true },
    
    maxGroupSize: { type: Number, required: true },
    
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard", "very hard"],
      required: [
        true,
        "Please select a valid difficulty: easy, medium, hard, or very hard."
      ]
    },
    
    ratingsAverage: { type: Number, min: 1, max: 5, default: 4.0 },
    
    ratingsQuantity: { type: Number, default: 0 },
    
    price: { type: Number, min: 0, required: [true, "A tour must have a price"] },
    
    priceDiscount :{ type: Number,
        validate: {
          validator: function (value) {
           const price =
        this.price ||
        this.getUpdate()?.price ||
        this.getUpdate()?.$set?.price;

      if (price == null) return true;
      return value < price;
    },
    message: "Discount cannot be greater than the price."
      },
    },
    
    summary: { type: String, required: [true, "A tour must have a summary"] },
    
    description: { type: String, required: [true, "A tour must have a description"] },
  
    
    startDates: { type: [Date], required: [true, "A tour must have a start date"]  },
    
    currency: { type: String },

  },
  {
    timestamps: true,   //  createdAt & updatedAt
    versionKey: false,   
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        if (ret.createdAt) {
          ret.createdAt = ret.createdAt.toISOString().slice(0, 16).replace('T', ' ');
        }
        if (ret.updatedAt) {
          ret.updatedAt = ret.updatedAt.toISOString().slice(0, 16).replace('T', ' ');
        }
        return ret;
      }
    },
    toObject : {virtuals: true}
  }
);

//Virtual Property
tourSchema.virtual("discountedPrice").get(function(){
  return this.price - this.priceDiscount;
})

//slug
tourSchema.virtual("slug").get(function(){
  return this.name.replaceAll(" ","-").toLowerCase();
})


//Document middleware
tourSchema.pre("save", function(){
  this.durationHour = this.duration *24;
});

tourSchema.post("findOneAndUpdate", function(doc){
   console.log(doc._id + " Mail sent to the user");
});


// Query Middleware
// Exclude premium tours from all find queries
    // tourSchema.pre("find", function(){
    //   this.find({premium: {$ne:true}})
    // })


//Aggregate Middleware - exclude premiums from the report
tourSchema.pre("aggregate", function(){
   this.pipeline().unshift( {$match: {premium: {$ne: true}}});
});



const Tour = mongoose.model("Tour", tourSchema);
export default Tour;
