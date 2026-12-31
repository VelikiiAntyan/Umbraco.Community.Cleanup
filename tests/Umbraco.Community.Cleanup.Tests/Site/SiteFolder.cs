using System.Text;
using Microsoft.AspNetCore.Hosting;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Emit;
using Microsoft.Extensions.FileProviders;

namespace Umbraco.Community.Cleanup.Tests.Site
{
    // The folder of a made-up site. While it exists it is the base directory of the app, so the plugin finds only the DLLs and files of the test
    public sealed class SiteFolder : IDisposable
    {
        private const string _baseDirectoryKey = "APP_CONTEXT_BASE_DIRECTORY";

        private readonly object? _previousBaseDirectory;

        public SiteFolder()
        {
            Path = Directory.CreateTempSubdirectory("cleanup-tests-").FullName + System.IO.Path.DirectorySeparatorChar;
            _previousBaseDirectory = AppContext.GetData(_baseDirectoryKey);
            AppContext.SetData(_baseDirectoryKey, Path);
        }

        public string Path { get; }

        public void AddFile(string relativePath, string text)
        {
            string path = System.IO.Path.Combine(Path, relativePath);
            Directory.CreateDirectory(System.IO.Path.GetDirectoryName(path)!);
            File.WriteAllText(path, text);
        }

        // Nobody can read the file until the result is disposed
        public IDisposable LockFile(string relativePath)
        {
            return new FileStream(System.IO.Path.Combine(Path, relativePath), FileMode.Open, FileAccess.Read, FileShare.None);
        }

        public void AddUmbracoAssembly()
        {
            string path = typeof(Umbraco.Cms.Core.Models.IContent).Assembly.Location;
            File.Copy(path, System.IO.Path.Combine(Path, System.IO.Path.GetFileName(path)));
        }

        public void AddAssembly(string name, string code, OptimizationLevel optimization = OptimizationLevel.Release)
        {
            AddAssembly(name, new[] { code }, optimization);
        }

        // It can use the DLLs that are in the folder already
        public void AddAssembly(string name, IEnumerable<string> files, OptimizationLevel optimization = OptimizationLevel.Release, string? embeddedFile = null)
        {
            IEnumerable<string> referencePaths = ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")!)
                .Split(System.IO.Path.PathSeparator)
                .Concat(Directory.GetFiles(Path, "*.dll"))
                .DistinctBy(System.IO.Path.GetFileName);

            CSharpCompilation compilation = CSharpCompilation.Create(
                name,
                files.Select(x => CSharpSyntaxTree.ParseText(x)),
                referencePaths.Select(x => MetadataReference.CreateFromFile(x)),
                new CSharpCompilationOptions(OutputKind.DynamicallyLinkedLibrary, optimizationLevel: optimization));

            var resources = new List<ResourceDescription>();
            if (embeddedFile != null)
            {
                resources.Add(new ResourceDescription("file.html", () => new MemoryStream(Encoding.UTF8.GetBytes(embeddedFile)), true));
            }

            EmitResult result = compilation.Emit(System.IO.Path.Combine(Path, name + ".dll"), manifestResources: resources);
            if (result.Success == false)
            {
                throw new InvalidOperationException(string.Join(Environment.NewLine, result.Diagnostics));
            }
        }

        public IWebHostEnvironment CreateEnvironment()
        {
            string webRootPath = System.IO.Path.Combine(Path, "wwwroot");
            Directory.CreateDirectory(webRootPath);

            var environment = new SiteEnvironment
            {
                ContentRootPath = Path,
                ContentRootFileProvider = new PhysicalFileProvider(Path),
                WebRootPath = webRootPath,
                WebRootFileProvider = new PhysicalFileProvider(webRootPath)
            };

            return environment;
        }

        public void Dispose()
        {
            AppContext.SetData(_baseDirectoryKey, _previousBaseDirectory);
            Directory.Delete(Path, recursive: true);
        }

        private class SiteEnvironment : IWebHostEnvironment
        {
            public required string ContentRootPath { get; set; }

            public required IFileProvider ContentRootFileProvider { get; set; }

            public required string WebRootPath { get; set; }

            public required IFileProvider WebRootFileProvider { get; set; }

            public string ApplicationName { get; set; } = "Site";

            public string EnvironmentName { get; set; } = "Production";
        }
    }
}
