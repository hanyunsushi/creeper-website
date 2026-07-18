import CoreImage
import Foundation
import UniformTypeIdentifiers
import Vision

guard CommandLine.arguments.count == 3 else {
    fatalError("Usage: vision-foreground-instances.swift <input-image> <output-directory>")
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
try FileManager.default.createDirectory(at: outputURL, withIntermediateDirectories: true)

let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(url: inputURL)
try handler.perform([request])

guard let observation = request.results?.first else {
    fatalError("No foreground instances found")
}

let context = CIContext()
for instance in observation.allInstances {
    let mask = try observation.generateScaledMaskForImage(
        forInstances: IndexSet(integer: instance),
        from: handler
    )
    let image = CIImage(cvPixelBuffer: mask)
    let output = outputURL.appendingPathComponent("instance-\(instance).png")
    try context.writePNGRepresentation(
        of: image,
        to: output,
        format: .L8,
        colorSpace: CGColorSpaceCreateDeviceGray()
    )
}

print(observation.allInstances.map(String.init).joined(separator: ","))
