import { createClient, defaultPlugins } from '@hey-api/openapi-ts';

const openApiUrl = process.argv[2];
if (openApiUrl === undefined) {
  console.error('ERROR: Missing URL to OpenAPI spec');
  console.error('Please provide the URL to the OpenAPI spec as the first argument found in package.json');
  console.error('Example: node generate-openapi.js https://localhost:5000/umbraco/swagger/umbracocommunitycleanup/swagger.json');
  process.exit(1);
}

// Needed to ignore self-signed certificates from running Umbraco on https on localhost
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

console.log(`Generating the OpenAPI client from ${openApiUrl}`);

try {
  // Not by createClient: it only prints a failed download, and the script would end without an error
  const response = await fetch(openApiUrl);
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  await createClient({
    input: await response.json(),
    output: 'src/api',
    plugins: [
      ...defaultPlugins,
      {
        // Throw on error responses, like the backoffice's own HTTP client, so tryExecute can report them
        name: '@hey-api/client-fetch',
        throwOnError: true,
        // The entry point gives the client its address
        baseUrl: false,
      },
    ],
  });
} catch (error) {
  console.error(`ERROR: Failed to generate the client: ${error.cause?.message ?? error.message}`);
  console.error('The URL to your Umbraco instance may be wrong or the instance is not running');
  console.error('Please verify or change the URL in the package.json for the script generate-client');
  process.exit(1);
}
