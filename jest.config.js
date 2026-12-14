export default {
    testEnvironment: "node",
    transform: {
        "^.+\\.js$": "babel-jest",
    },
    transformIgnorePatterns: ["/node_modules/(?!cookie/)"],
    moduleFileExtensions: ["js"],
    testMatch: ["**/__tests__/**/*.js", "**/?(*.)+(spec|test).js"],
};