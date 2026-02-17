class APIFeatures {
  constructor(query, params, formatttedParams) {
    this.query = query;     // database query
    this.params = params;   //parameters coming from the API request
    this.formatttedParams = formatttedParams;   //formatted parameters coming from the middleware
  }

  filter() {
    this.query = this.query.find(this.formatttedParams);
    return this;
  }

  sort() {
    if (this.params.sort) {
      this.query.sort(this.params.sort.replaceAll(",", " "));
    }

    return this;
  }

  select() {
    if (this.params.fields) {
      this.query.select(this.params.fields.replaceAll(",", " "));
    }
    return this;
  }

  pagination() {
    const page = Number(this.params.page) || 1;

    const limit = Number(this.params.limit) || 15;

    const skipCount = (page - 1) * limit;
    this.query.skip(skipCount).limit(limit);

    return this;
  }
}

export default APIFeatures;
