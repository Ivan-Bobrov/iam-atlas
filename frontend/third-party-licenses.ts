import { readdirSync, readFileSync, realpathSync } from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"

const OUTPUT_FILE_NAME = "third-party-licenses.txt"
const LICENSE_FILE_PATTERN = /^(licen[cs]e|copying|notice)(\.|$)/i
const CSS_PACKAGE_IMPORT_PATTERN =
  /@import\s+["']((?:@[^/"']+\/)?[^./"'][^/"']*)/g

/*
 * Packages that ship without a license file, mapped to the package from the
 * same source repository that contains the text.
 */
const licenseTextSources: Record<string, string> = {
  "react-compiler-runtime": "react",
}

const introduction = `Third-party licenses

The IAM Atlas application contains the npm packages below.
Each entry names the package, its license, its source, and its license text.

IAM Atlas itself is licensed under the Apache License 2.0:
https://github.com/Ivan-Bobrov/iam-atlas

The HAW Hamburg and TeSSA logos belong to their owners and are not covered by
that license.
`

type PackageManifest = {
  license?: string
  name: string
  version: string
}

type LicensedPackage = {
  licenseText: string
  manifest: PackageManifest
}

function getPackageDirectory(moduleId: string) {
  return /^.*\/node_modules\/(?:@[^/]+\/)?[^/]+/.exec(moduleId)?.[0]
}

function readLicensedPackage(directory: string): LicensedPackage {
  const licenseText = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && LICENSE_FILE_PATTERN.test(entry.name))
    .map((entry) =>
      readFileSync(path.join(directory, entry.name), "utf8").trim()
    )
    .join("\n\n")
  const manifest = JSON.parse(
    readFileSync(path.join(directory, "package.json"), "utf8")
  ) as PackageManifest

  return { licenseText, manifest }
}

/*
 * Writes the licenses of all npm packages in the production bundle to one text
 * file. The build fails when a package has no license text, so that a new
 * dependency cannot be shipped without its license.
 */
export function thirdPartyLicenses(): Plugin {
  let root = ""

  return {
    name: "third-party-licenses",
    apply: "build",
    configResolved(config) {
      root = config.root
    },
    generateBundle(_options, bundle) {
      const directories = new Set<string>()

      for (const output of Object.values(bundle)) {
        if (output.type === "chunk") {
          for (const moduleId of output.moduleIds) {
            const directory = getPackageDirectory(moduleId)

            if (directory) {
              directories.add(realpathSync(directory))
            }
          }
        }
      }

      // Tailwind CSS inlines style sheet imports, so they are not modules.
      for (const moduleId of this.getModuleIds()) {
        if (moduleId.endsWith(".css") && !getPackageDirectory(moduleId)) {
          const styleSheet = readFileSync(moduleId, "utf8")

          for (const [, name] of styleSheet.matchAll(
            CSS_PACKAGE_IMPORT_PATTERN
          )) {
            directories.add(realpathSync(path.join(root, "node_modules", name)))
          }
        }
      }

      const packages = [...directories]
        .map(readLicensedPackage)
        .sort((first, second) =>
          first.manifest.name.localeCompare(second.manifest.name, "en")
        )

      const entries = packages.map(({ licenseText, manifest }) => {
        const { license, name, version } = manifest
        const text =
          licenseText ||
          packages.find(
            (candidate) => candidate.manifest.name === licenseTextSources[name]
          )?.licenseText

        if (!license || !text) {
          this.error(`No license information found for ${name}@${version}.`)
        }

        return [
          `${name} ${version}`,
          `License: ${license}`,
          `Source: https://www.npmjs.com/package/${name}/v/${version}`,
          "",
          text,
          "",
        ].join("\n")
      })

      this.emitFile({
        fileName: OUTPUT_FILE_NAME,
        source: [introduction, ...entries].join(`\n${"-".repeat(80)}\n\n`),
        type: "asset",
      })
    },
  }
}
