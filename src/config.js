const environments  = {
    development: "https://localhost:44376/api",
    production: "https://apirpmtecnodeploy.azurewebsites.net/api",
};
const config = {
    apiUrl: environments.development,
  };
export default config;