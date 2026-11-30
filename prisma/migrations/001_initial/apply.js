// mongosh "$DATABASE_URL" prisma/migrations/001_initial/apply.js
db.RateBucket.createIndex({expiresAt:1},{expireAfterSeconds:0});
db.User.createIndex({googleId:1},{unique:true,partialFilterExpression:{googleId:{$type:'string'}}});