// lire-japonais.swift — lit des lignes de japonais sur l'entrée et rend, pour chaque ligne, ses mots avec leur lecture
// en lettres latines, d'après l'analyseur de macOS : [[position, longueur, lecture], …]. Utilisé par outils/verifier-lectures.mjs,
// qui le compile tout seul (il faut les outils de développement d'Apple : xcode-select --install).
import Foundation
while let line = readLine(strippingNewline: true) {
  let s = line as NSString
  let tok = CFStringTokenizerCreate(kCFAllocatorDefault, s, CFRangeMake(0, s.length), kCFStringTokenizerUnitWord, Locale(identifier: "ja_JP") as CFLocale)
  var out: [[Any]] = []
  while true {
    let t = CFStringTokenizerAdvanceToNextToken(tok)
    if t.rawValue == 0 { break }
    let r = CFStringTokenizerGetCurrentTokenRange(tok)
    let latin = CFStringTokenizerCopyCurrentTokenAttribute(tok, kCFStringTokenizerAttributeLatinTranscription) as? String ?? ""
    out.append([r.location, r.length, latin])
  }
  let data = try! JSONSerialization.data(withJSONObject: out)
  print(String(data: data, encoding: .utf8)!)
}
