param(
  [Parameter(Mandatory)][string]$OutputPath,
  [ValidateRange(1, 12)][int]$Quest
)

$ErrorActionPreference = 'Stop'
if ($OutputPath -match '^(?:[\\/]{2}|[a-z][a-z0-9+.-]*://)' -or $OutputPath.Contains('::') -or
    $OutputPath -match '(?:^|[\\/])\.\.(?:[\\/]|$)' -or ($IsWindows -and $OutputPath -match '^[a-z]:(?![\\/])')) {
  throw 'OutputPath must be a local directory.'
}
$root = Get-Item -LiteralPath $OutputPath -Force
if ($root -isnot [IO.DirectoryInfo] -or -not $root.Parent) { throw 'Expected a local output directory, not a volume root.' }
for ($parent = $root; $null -ne $parent; $parent = $parent.Parent) {
  if ($parent.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'OutputPath must not pass through a link or junction.' }
}
$rootFull = [IO.Path]::TrimEndingDirectorySeparator($root.FullName)
$comparison = if ($IsWindows) { [StringComparison]::OrdinalIgnoreCase } else { [StringComparison]::Ordinal }
function Test-ContainsPath([string]$Parent, [string]$Child) {
  $prefix = if ([IO.Path]::EndsInDirectorySeparator($Parent)) { $Parent } else { $Parent + [IO.Path]::DirectorySeparatorChar }
  $Child.Equals($Parent, $comparison) -or $Child.StartsWith($prefix, $comparison)
}

$pack = [IO.Directory]::GetParent($PSScriptRoot)
if (Test-Path -LiteralPath (Join-Path $pack.FullName 'SKILL.md') -PathType Leaf) {
  $boundary = $pack
  if ($null -ne $pack.Parent -and $null -ne $pack.Parent.Parent -and $null -ne $pack.Parent.Parent.Parent -and
      $pack.Parent.Name.Equals('skills', $comparison) -and $pack.Parent.Parent.Name.Equals('.github', $comparison)) {
    $boundary = $pack.Parent.Parent.Parent
  }
  # An export inside a Git checkout still has that checkout's boundary; a loose pack has none.
  for ($parent = $boundary; $parent.Parent; $parent = $parent.Parent) {
    if (Test-Path -LiteralPath (Join-Path $parent.FullName '.git')) {
      $boundary = $parent
      break
    }
  }
  if ((Test-ContainsPath $boundary.FullName $rootFull) -or (Test-ContainsPath $rootFull $boundary.FullName)) {
    throw 'OutputPath must be separate from the formula pack or repository.'
  }
} elseif (-not $rootFull.Equals($pack.FullName, $comparison)) {
  throw 'Run the installed checker against its own output directory.'
}
for ($parent = $root; $parent.Parent; $parent = $parent.Parent) {
  if ((Test-Path -LiteralPath (Join-Path $parent.FullName '.github/skills/legacy-quest-formula/SKILL.md') -PathType Leaf) -and
      (Test-Path -LiteralPath (Join-Path $parent.FullName '.github/skills/legacy-quest-formula/scripts/Test-QuestReadiness.ps1') -PathType Leaf)) {
    throw 'OutputPath must be outside the formula repository.'
  }
}

# Resolve components before reading a file: lexical containment alone misses junctions.
function Get-OutputItem([string]$RelativePath, [switch]$Navigation) {
  $item = $root
  foreach ($part in ($RelativePath -split '[/\\]')) {
    if ($item -isnot [IO.DirectoryInfo]) { return $null }
    if ($Navigation) {
      if ($part -in '', '.') { continue }
      if ($part -eq '..') {
        if ($item.FullName.Equals($rootFull, $comparison)) { return $null }
        $item = $item.Parent
        continue
      }
    }
    if (-not $part -or $part -in '.', '..' -or $part -match '[<>:"|?*\x00-\x1f]|[. ]$|^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)') { return $null }
    $path = Join-Path $item.FullName $part
    if (-not (Test-Path -LiteralPath $path)) { return $null }
    $item = Get-Item -LiteralPath $path -Force
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { return $null }
  }
  return $item
}

function Test-Fields($Object, [string[]]$Names) {
  if ($Object.ValueKind -ne 'Object') { return $false }
  $keys = @($Object.EnumerateObject() | ForEach-Object Name)
  if ($keys.Count -ne $Names.Count) { return $false }
  foreach ($name in $Names) { if ($name -cnotin $keys) { return $false } }
  return $true
}

function Test-StringField($Object, [string]$Name, [string[]]$Allowed) {
  $value = $Object.GetProperty($Name)
  return $value.ValueKind -eq 'String' -and $value.GetString() -cin $Allowed
}

$unknown = 'Governance readiness not met: origin unknown.'
$originFile = Get-OutputItem 'docs/workshop-data.json'
if ($originFile -isnot [IO.FileInfo]) { throw "$unknown Missing or unsafe docs/workshop-data.json; do not backfill." }
try {
  $document = [Text.Json.JsonDocument]::Parse([IO.File]::ReadAllText($originFile.FullName))
} catch [Text.Json.JsonException] {
  throw "$unknown Malformed docs/workshop-data.json."
}
try {
  $data = $document.RootElement
  if (-not (Test-Fields $data @('schemaVersion','purpose','inputMode','intendedAudience','distributionStatus','artifacts')) -or
      $data.GetProperty('schemaVersion').GetRawText() -cne '1' -or
      -not (Test-StringField $data 'purpose' 'workshop') -or
      -not (Test-StringField $data 'inputMode' 'unseeded') -or
      -not (Test-StringField $data 'intendedAudience' 'local') -or
      -not (Test-StringField $data 'distributionStatus' 'not-cleared')) {
    throw "$unknown Expected version 1 local, unseeded workshop metadata with distribution not cleared."
  }
  $entries = $data.GetProperty('artifacts')
  if ($entries.ValueKind -ne 'Array' -or $entries.GetArrayLength() -lt 1) { throw "$unknown Expected a nonempty artifacts array." }
  $unobservedCategories = 0
  foreach ($entry in $entries.EnumerateArray()) {
    if (-not (Test-Fields $entry @('scope','method','modelChannelCategory')) -or
        -not (Test-StringField $entry 'method' @('model','manual','deterministic')) -or $entry.GetProperty('scope').ValueKind -ne 'String') {
      throw "$unknown Invalid artifact fields or method."
    }
    $scope = $entry.GetProperty('scope').GetString()
    if ($scope -cnotmatch '\A[A-Za-z0-9._-]+(?:/[A-Za-z0-9._-]+)*\z' -or $scope -ieq 'docs/workshop-data.json' -or -not (Get-OutputItem $scope)) {
      throw "$unknown Artifact scope must identify an existing, output-relative file or directory without links."
    }
    if ($entry.GetProperty('method').GetString() -ceq 'model') {
      # The literal unobserved records an unknown category; it never verifies origin or satisfies a policy.
      if (-not (Test-StringField $entry 'modelChannelCategory' @('organization-managed','third-party-managed','on-device','unobserved'))) {
        throw "$unknown Model artifacts require a non-secret channel category or the literal unobserved."
      }
      if ($entry.GetProperty('modelChannelCategory').GetString() -ceq 'unobserved') { $unobservedCategories++ }
    } elseif ($entry.GetProperty('modelChannelCategory').ValueKind -ne 'Null') {
      throw "$unknown Non-model artifacts require a null channel category."
    }
  }
} finally {
  $document.Dispose()
}

function Test-ReadmeLinks([IO.FileInfo]$File) {
  $text = [IO.File]::ReadAllText($File.FullName)
  $text = [regex]::Replace($text, '(?ms)^```[^\r\n]*\r?\n.*?^```[ \t]*\r?$', '')
  foreach ($link in [regex]::Matches($text, '\]\((?:<([^>\r\n]+)>|([^\s()]+))(?:[ \t]+"[^"\r\n]*")?\)')) {
    $target = $link.Groups[1].Value + $link.Groups[2].Value
    if ($target -match '^(?:https?://|mailto:)') { continue }
    $path = [Uri]::UnescapeDataString(($target -split '[?#]', 2)[0])
    if (-not $path) { continue }
    if ($path -match '^[\\/]|:') { throw 'Expected an output-relative README link.' }
    $base = [IO.Path]::GetRelativePath($rootFull, $File.DirectoryName)
    if (-not (Get-OutputItem "$base/$path" -Navigation)) { throw "Broken or out-of-output local link in $($File.Name)." }
  }
}

$required = @(
  'README.md',
  'app/web/index.html',
  'docs/images/eagledesk.png',
  'package.json',
  'scripts/Test-QuestReadiness.ps1',
  'scripts/Test-QuestFlag.ps1',
  'scripts/LICENSE',
  'quests/clues.json',
  'quests/flags.sha256',
  'evals/eagledesk-quests/eval.yaml'
)
foreach ($file in $required) {
  if ((Get-OutputItem $file) -isnot [IO.FileInfo]) {
    throw "Missing or unsafe required output file: $file"
  }
}

Test-ReadmeLinks (Get-OutputItem 'README.md')
$questDirectories = @(Get-ChildItem -LiteralPath (Join-Path $rootFull 'quests') -Directory | Where-Object { $_.Name -match '^\d{2}-' })
if ($questDirectories.Count -ne 12) { throw 'Expected twelve generated quest directories.' }
$questDirectoryNames = @{}
foreach ($number in 1..12) {
  $prefix = '{0:D2}-' -f $number
  $matchingQuestDirectories = @($questDirectories | Where-Object { $_.Name.StartsWith($prefix, [StringComparison]::Ordinal) })
  if ($matchingQuestDirectories.Count -ne 1) { throw "Expected one quest $prefix directory." }
  $brief = Get-OutputItem "quests/$($matchingQuestDirectories[0].Name)/README.md"
  if ($brief -isnot [IO.FileInfo]) {
    throw "Expected one quest $($number.ToString('D2')) directory with a README."
  }
  Test-ReadmeLinks $brief
  $questDirectoryNames[$number] = $matchingQuestDirectories[0].Name
}

$hashLines = [IO.File]::ReadAllLines((Get-OutputItem 'quests/flags.sha256').FullName)
$hashes = @{}
$flagFormat = 'Expected twelve unique flag hashes in the required format.'
if ($hashLines.Length -ne 12) { throw $flagFormat }
foreach ($line in $hashLines) {
  $row = [regex]::Match($line, '\A(0[1-9]|1[0-2]) ([a-f0-9]{64})\z')
  if (-not $row.Success -or $hashes.ContainsKey($row.Groups[1].Value)) { throw $flagFormat }
  $hashes.Add($row.Groups[1].Value, $row.Groups[2].Value)
}

try {
  $clueDocument = [Text.Json.JsonDocument]::Parse([IO.File]::ReadAllText((Get-OutputItem 'quests/clues.json').FullName))
} catch [Text.Json.JsonException] {
  throw 'Malformed quest clue manifest.'
}
try {
  $clues = $clueDocument.RootElement
  if ($clues.ValueKind -ne 'Array' -or $clues.GetArrayLength() -ne 12) { throw 'Expected twelve unique quest clues.' }
  $questsWithClues = [Collections.Generic.HashSet[int]]::new()
  $markers = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
  foreach ($clue in $clues.EnumerateArray()) {
    $clueQuest = 0
    if (-not (Test-Fields $clue @('quest', 'file', 'marker')) -or $clue.GetProperty('quest').ValueKind -ne 'Number' -or
        -not $clue.GetProperty('quest').TryGetInt32([ref]$clueQuest) -or $clueQuest -notin 1..12 -or -not $questsWithClues.Add($clueQuest) -or
        $clue.GetProperty('file').ValueKind -ne 'String' -or $clue.GetProperty('marker').ValueKind -ne 'String') {
      throw 'Expected a unique integer quest number, source path and marker.'
    }
    $marker = $clue.GetProperty('marker').GetString()
    if (-not $marker.Trim() -or $marker -cne $marker.Trim() -or $marker -match '[:\r\n]' -or $marker -imatch '\AHVE-(?:ANCHOR|QUEST)\z' -or
        -not $markers.Add($marker)) {
      throw 'Expected a unique nonblank clue marker.'
    }
    $source = Get-OutputItem ($clue.GetProperty('file').GetString())
    if ($source -isnot [IO.FileInfo]) { throw 'Expected a safe output-relative clue file.' }
    $prefix = [regex]::new('\A[ \t]*(?:(?<comment><!--|/\*|//|--|#|;|'')[ \t]*)?' + [regex]::Escape($marker) + ':',
      [Text.RegularExpressions.RegexOptions]'IgnoreCase,CultureInvariant')
    $count = 0
    $value = $null
    foreach ($line in [IO.File]::ReadLines($source.FullName)) {
      $start = $prefix.Match($line)
      if (-not $start.Success) { continue }
      $count++
      if (-not $start.Value.EndsWith("${marker}:", [StringComparison]::Ordinal)) { continue }
      $end = switch ($start.Groups['comment'].Value) {
        '<!--' { '-->' }
        '/*' { '\*/' }
        default { '' }
      }
      $flag = [regex]::Match($line.Substring($start.Length), '\A (?<value>[a-z0-9]+(?:-[a-z0-9]+)*)[ \t]*' + $end + '[ \t]*\z')
      if ($flag.Success) { $value = $flag.Groups['value'].Value }
    }
    if ($count -ne 1 -or -not $value) { throw "Expected one correctly formatted clue marker line for quest $clueQuest." }
    $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($value))).ToLowerInvariant()
    if ($hash -cne $hashes[('{0:D2}' -f $clueQuest)]) { throw "Flag hash mismatch for quest $clueQuest." }
  }
} finally {
  $clueDocument.Dispose()
}

function Get-BlockItems([string]$Text, [int]$MinimumIndent) {
  $first = [regex]::Match($Text, '(?m)^(?<indent> *)[^ #\n]')
  if (-not $first.Success -or $first.Groups['indent'].Length -lt $MinimumIndent) { return }
  $indent = $first.Groups['indent'].Value
  [regex]::Matches($Text, "(?ms)^(?<indent>$indent)(?<header>[^ #\n][^\n]*)\n?(?<body>.*?)(?=^$indent[^ #\n]|\z)")
}

function Get-YamlSlug([string]$Text) {
  [regex]::Match($Text, '\A[ \t]*(?<quote>["'']?)(?<slug>[a-z0-9]+(?:-[a-z0-9]+)*)\k<quote>(?:[ \t]+#[^\n]*)?[ \t]*\z').Groups['slug'].Value
}

# Inspect only the documented block-list form; Vally lint owns full YAML and grader validation.
$evalText = [IO.File]::ReadAllText((Get-OutputItem 'evals/eagledesk-quests/eval.yaml').FullName).Replace("`r`n", "`n")
$stimulusError = 'Expected one Vally stimulus for each of the twelve quests in the stimuli block list.'
$blocks = [regex]::Matches($evalText, '(?ms)^stimuli:[ \t]*(?:#[^\n]*)?\n(?<items>.*?)(?=^[^ #\n-]|\z)')
if ($blocks.Count -ne 1) { throw $stimulusError }
$stimuli = @(Get-BlockItems $blocks[0].Groups['items'].Value 0)
if ($stimuli.Count -ne 12) { throw $stimulusError }
$questNumbers = [Collections.Generic.HashSet[string]]::new()
$graderNames = [Collections.Generic.HashSet[string]]::new()
$graderError = 'Expected at least one typed grader per Vally stimulus, with globally unique grader names.'
foreach ($stimulus in $stimuli) {
  $header = [regex]::Match($stimulus.Groups['header'].Value, '\A- name:[ \t]+(?<value>.*)\z')
  $name = Get-YamlSlug $header.Groups['value'].Value
  if ($name -cnotmatch '\Aquest-(0[1-9]|1[0-2])-' -or -not $questNumbers.Add($name.Substring(6, 2))) { throw $stimulusError }
  $indent = $stimulus.Groups['indent'].Value + '  '
  $graders = [regex]::Matches($stimulus.Groups['body'].Value,
    "(?ms)^${indent}graders:[ \t]*(?:#[^\n]*)?\n(?<items>.*?)(?=^${indent}[^ #\n-]|\z)")
  if ($graders.Count -ne 1) { throw $graderError }
  $items = @(Get-BlockItems $graders[0].Groups['items'].Value $indent.Length)
  if (-not $items.Count) { throw $graderError }
  foreach ($grader in $items) {
    $header = $grader.Groups['header'].Value
    $fieldIndent = $grader.Groups['indent'].Value + '  '
    if ($header -cnotmatch '\A-(?: |\z)') { throw $graderError }
    $fields = "$fieldIndent$($header.Substring([Math]::Min(2, $header.Length)))`n$($grader.Groups['body'].Value)"
    $types = [regex]::Matches($fields, "(?m)^${fieldIndent}type:[ \t]+(?<value>[^\n]*)$")
    $names = [regex]::Matches($fields, "(?m)^${fieldIndent}name:[ \t]+(?<value>[^\n]*)$")
    if ($types.Count -ne 1 -or $names.Count -ne 1 -or -not (Get-YamlSlug $types[0].Groups['value'].Value) -or
        -not ($graderName = Get-YamlSlug $names[0].Groups['value'].Value) -or -not $graderNames.Add($graderName)) {
      throw $graderError
    }
  }
}

$categoryNote = if ($unobservedCategories) { " Model channel category unobserved in $unobservedCategories artifact declaration(s)." } else { '' }

# The packaged HVE Core run map. SKILL.md documents the same values; quests/quests.json must match them exactly.
$hveCoreVersion = '3.2.2'
$runMap = @(
  @{ hve = @('skill:documentation'); conditional = @(); anchors = @('ui-entry', 'optional-topology')
     outcomes = @('launch', 'offline-boundary', 'verified-behavior') },
  @{ hve = @('skill:rpi-research'); conditional = @(); anchors = @('ui-lookup', 'logic-lookup', 'data-store', 'ui-hold', 'logic-hold')
     outcomes = @('presentation', 'application', 'data', 'unknowns') },
  @{ hve = @('agent:dt-coach', 'skill:ux-artifacts'); conditional = @(); anchors = @('persona-cards', 'system-notes')
     outcomes = @('roles', 'journey', 'inclusion', 'unvalidated') },
  @{ hve = @('agent:brd-builder', 'agent:prd-builder'); conditional = @(); anchors = @('system-notes', 'backlog')
     outcomes = @('measure', 'scope', 'failure', 'first-slice') },
  @{ hve = @('skill:functional-planner'); conditional = @(); anchors = @('backlog')
     outcomes = @('priority', 'dependencies', 'acceptance', 'tracker-gate') },
  @{ hve = @('agent:system-architecture-reviewer', 'skill:adr-author'); conditional = @()
     anchors = @('legacy-specimens', 'optional-topology', 'data-store'); outcomes = @('alternatives', 'decision', 'runtime-boundary') },
  @{ hve = @('skill:root-cause-analysis'); conditional = @(); anchors = @('conflict-replay', 'conflict-control', 'logic-expiry')
     outcomes = @('reproduction', 'control', 'causal-limit') },
  @{ hve = @('skill:security-planning'); conditional = @(); anchors = @('trust-boundary', 'data-store')
     outcomes = @('assets', 'trust-boundary', 'proposed-controls', 'approval-gate') },
  @{ hve = @('agent:sssc-planner'); conditional = @(); anchors = @('dependency-notes')
     outcomes = @('inventory', 'licenses', 'build-evidence', 'limits') },
  @{ hve = @('skill:accessibility', 'agent:privacy-planner'); conditional = @(); anchors = @('ui-status', 'ui-hold', 'data-store')
     outcomes = @('keyboard', 'status', 'data-flow', 'safeguards', 'unperformed') },
  @{ hve = @('agent:rai-planner'); conditional = @('agent:experiment-designer'); anchors = @('feature-claims')
     outcomes = @('feature-assessment', 'decision', 'reconsideration') },
  @{ hve = @('skill:rpi-research', 'skill:rpi-plan', 'skill:rpi-implement', 'skill:rpi-review'); conditional = @()
     anchors = @('tests-focused', 'logic-hold', 'conflict-control'); outcomes = @('small-slice', 'regression', 'review', 'report') }
)
$anchorIds = @('ui-entry', 'ui-lookup', 'ui-hold', 'ui-status', 'logic-lookup', 'logic-hold', 'logic-expiry', 'data-store',
  'conflict-replay', 'conflict-control', 'tests-focused', 'legacy-specimens', 'optional-topology', 'trust-boundary',
  'feature-claims', 'dependency-notes', 'system-notes', 'persona-cards', 'backlog')
$testIds = @('flight-lookup-query', 'flight-lookup-submit', 'flight-results', 'flight-row', 'seat-hold-submit', 'hold-status',
  'clock-advance', 'data-reset', 'conflict-replay', 'conflict-control', 'conflict-result', 'status-bar')

function Get-Strings($Element) {
  if ($Element.ValueKind -ne 'Array') { return $null }
  $values = [Collections.Generic.List[string]]::new()
  foreach ($item in $Element.EnumerateArray()) {
    if ($item.ValueKind -ne 'String') { return $null }
    $values.Add($item.GetString())
  }
  return , $values.ToArray()
}

function Test-SameStrings($Element, [string[]]$Expected) {
  $actual = Get-Strings $Element
  if ($actual -isnot [string[]] -or $actual.Count -ne $Expected.Count) { return $false }
  for ($i = 0; $i -lt $Expected.Count; $i++) { if ($actual[$i] -cne $Expected[$i]) { return $false } }
  return $true
}

$manifestItem = Get-OutputItem 'quests/quests.json'
if ($manifestItem -isnot [IO.FileInfo]) { throw 'Missing or unsafe quest run manifest: quests/quests.json' }
try {
  $manifestDocument = [Text.Json.JsonDocument]::Parse([IO.File]::ReadAllText($manifestItem.FullName))
} catch [Text.Json.JsonException] {
  throw 'Malformed quest run manifest.'
}
$anchorFiles = @{}
try {
  $manifest = $manifestDocument.RootElement
  if (-not (Test-Fields $manifest @('schemaVersion', 'hveCore', 'anchors', 'quests')) -or
      $manifest.GetProperty('schemaVersion').GetRawText() -cne '1' -or -not (Test-StringField $manifest 'hveCore' $hveCoreVersion)) {
    throw "Expected a version 1 quest run manifest for HVE Core $hveCoreVersion."
  }
  $anchorEntries = $manifest.GetProperty('anchors')
  if ($anchorEntries.ValueKind -ne 'Array' -or $anchorEntries.GetArrayLength() -ne $anchorIds.Count) {
    throw "Expected one manifest entry for each packaged anchor: $($anchorIds -join ', ')."
  }
  foreach ($entry in $anchorEntries.EnumerateArray()) {
    if (-not (Test-Fields $entry @('id', 'file')) -or -not (Test-StringField $entry 'id' $anchorIds) -or
        $entry.GetProperty('file').ValueKind -ne 'String' -or $anchorFiles.ContainsKey($entry.GetProperty('id').GetString())) {
      throw 'Expected each packaged anchor id once, with a source file.'
    }
    $id = $entry.GetProperty('id').GetString()
    $file = $entry.GetProperty('file').GetString()
    if ($file -cnotmatch '\A[A-Za-z0-9._-]+(?:/[A-Za-z0-9._-]+)*\z' -or $file -imatch '\.json\z' -or
        $file -imatch '\A(?:quests|scripts|evals|docs/images|\.hve-walkthrough|\.copilot-tracking|\.git)(?:/|\z)' -or
        $file -imatch '(?:\A|/)node_modules(?:/|\z)' -or (Get-OutputItem $file) -isnot [IO.FileInfo]) {
      throw "Anchor $id must name an existing output source file outside quests, scripts, evals, captures and quest evidence."
    }
    $anchorFiles[$id] = $file
  }
  $ui = @('ui-entry', 'ui-lookup', 'ui-hold', 'ui-status' | ForEach-Object { $anchorFiles[$_] })
  $logic = @('logic-lookup', 'logic-hold', 'logic-expiry' | ForEach-Object { $anchorFiles[$_] })
  if ($anchorFiles['ui-entry'] -cne 'app/web/index.html' -or @($ui | Where-Object { -not $_.StartsWith('app/web/', [StringComparison]::Ordinal) }).Count -or
      @($logic | Where-Object { $_ -in $ui }).Count -or $anchorFiles['data-store'] -in ($ui + $logic)) {
    throw 'Anchors must keep the layers apart: ui-* under app/web (ui-entry in app/web/index.html), logic-* in other files and data-store in its own file.'
  }

  $anchorLine = [regex]::new('\A[ \t]*(?:(?<comment><!--|/\*|//|--|#|;|'')[ \t]*)?HVE-ANCHOR:',
    [Text.RegularExpressions.RegexOptions]'IgnoreCase,CultureInvariant')
  foreach ($file in @($anchorFiles.Values | Sort-Object -Unique)) {
    $found = @{}
    foreach ($line in [IO.File]::ReadLines((Get-OutputItem $file).FullName)) {
      $start = $anchorLine.Match($line)
      if (-not $start.Success) { continue }
      $end = switch ($start.Groups['comment'].Value) {
        '<!--' { '-->' }
        '/*' { '\*/' }
        default { '' }
      }
      $anchor = [regex]::Match($line.Substring($start.Length), '\A (?<id>[a-z0-9]+(?:-[a-z0-9]+)*)[ \t]*' + $end + '[ \t]*\z')
      if (-not $start.Value.EndsWith('HVE-ANCHOR:', [StringComparison]::Ordinal) -or -not $anchor.Success) {
        throw "Malformed HVE-ANCHOR line in $file."
      }
      $found[$anchor.Groups['id'].Value] = 1 + [int]$found[$anchor.Groups['id'].Value]
    }
    foreach ($id in @($anchorFiles.Keys | Where-Object { $anchorFiles[$_] -ceq $file })) {
      if ($found[$id] -ne 1) { throw "Expected exactly one standalone HVE-ANCHOR: $id line in $file." }
    }
  }

  $questEntries = $manifest.GetProperty('quests')
  if ($questEntries.ValueKind -ne 'Array' -or $questEntries.GetArrayLength() -ne 12) { throw 'Expected twelve quest run manifest entries.' }
  $index = 0
  foreach ($entry in $questEntries.EnumerateArray()) {
    $index++
    $id = '{0:D2}' -f $index
    $expected = $runMap[$index - 1]
    $number = 0
    if (-not (Test-Fields $entry @('quest', 'directory', 'start', 'hve', 'conditional', 'anchors', 'artifact', 'receipt', 'outcomes')) -or
        $entry.GetProperty('quest').ValueKind -ne 'Number' -or -not $entry.GetProperty('quest').TryGetInt32([ref]$number) -or
        $number -ne $index -or -not (Test-StringField $entry 'directory' "quests/$($questDirectoryNames[$index])") -or
        -not (Test-StringField $entry 'start' "HVE-QUEST $id") -or
        -not (Test-StringField $entry 'artifact' ".hve-walkthrough/$id.md") -or
        -not (Test-StringField $entry 'receipt' ".hve-walkthrough/$id.json") -or
        -not (Test-SameStrings $entry.GetProperty('hve') $expected.hve) -or
        -not (Test-SameStrings $entry.GetProperty('conditional') $expected.conditional) -or
        -not (Test-SameStrings $entry.GetProperty('anchors') $expected.anchors) -or
        -not (Test-SameStrings $entry.GetProperty('outcomes') $expected.outcomes)) {
      throw "Quest $id in quests/quests.json does not match the packaged HVE Core run map."
    }
    $briefText = [IO.File]::ReadAllText((Get-OutputItem "quests/$($questDirectoryNames[$index])/README.md").FullName)
    if ($briefText -cnotmatch "(?m)^[ \t]*HVE-QUEST $id[ \t]*\r?$") { throw "Quest $id brief must show the start line HVE-QUEST $id." }
    foreach ($anchor in $expected.anchors) {
      if (-not $briefText.Contains("``$anchor``")) { throw "Quest $id brief must name its anchor ``$anchor``." }
    }
  }
} finally {
  $manifestDocument.Dispose()
}

$webTexts = @(Get-ChildItem -LiteralPath (Get-OutputItem 'app/web').FullName -Recurse -File -Include '*.html', '*.htm', '*.js', '*.mjs' |
  Where-Object { $_.FullName -notmatch '[\\/]node_modules[\\/]' -and -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) } |
  ForEach-Object { [IO.File]::ReadAllText($_.FullName) } | Where-Object { $_ -match 'testid' })
foreach ($testId in $testIds) {
  $pattern = '(["''`])' + [regex]::Escape($testId) + '\1'
  if (-not @($webTexts | Where-Object { $_ -cmatch $pattern }).Count) { throw "Missing frontend test id: $testId" }
}

Write-Output "Structural readiness passed: local provenance fields, required files and links, twelve briefs, clue markers/hashes, the HVE Core $hveCoreVersion run manifest, source anchors, frontend test ids and twelve Vally stimuli with named typed graders.$categoryNote Distribution: not-cleared. This does not verify origin, authorize release, test frontend behavior or establish learner competency."
if (-not $PSBoundParameters.ContainsKey('Quest')) { return }

# Completion receipt mode: the receipt shape the run map asks each quest to leave in .hve-walkthrough.
$id = '{0:D2}' -f $Quest
$expected = $runMap[$Quest - 1]

function Get-Property($Element, [string]$Name) {
  if ($Element.ValueKind -ne 'Object') { return $null }
  foreach ($property in $Element.EnumerateObject()) { if ($property.Name -ceq $Name) { return $property.Value } }
  return $null
}

function Get-FileSha256([string]$RelativePath) {
  $item = Get-OutputItem $RelativePath
  if ($item -isnot [IO.FileInfo]) { return $null }
  [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([IO.File]::ReadAllBytes($item.FullName))).ToLowerInvariant()
}

function Test-Digest([string]$RelativePath, $Digest) {
  $null -ne $Digest -and $Digest.ValueKind -eq 'String' -and $Digest.GetString() -cmatch '\A[a-f0-9]{64}\z' -and
    (Get-FileSha256 $RelativePath) -ceq $Digest.GetString()
}

function Test-Substantive([string]$Text) {
  @(($Text ?? '').Trim() -split '\s+' | Where-Object { $_ }).Count -ge 3
}

function Read-Receipt([int]$Number) {
  $file = Get-OutputItem ('.hve-walkthrough/{0:D2}.json' -f $Number)
  if ($file -isnot [IO.FileInfo]) { throw ('Missing quest {0:D2} completion receipt .hve-walkthrough/{0:D2}.json.' -f $Number) }
  try {
    $document = [Text.Json.JsonDocument]::Parse([IO.File]::ReadAllText($file.FullName))
  } catch [Text.Json.JsonException] {
    throw ('Malformed quest {0:D2} completion receipt.' -f $Number)
  }
  try { $element = $document.RootElement.Clone() } finally { $document.Dispose() }
  $previous = if ($Number -eq 1) { 'null' } else { [string]($Number - 1) }
  if ((Get-Property $element 'schemaVersion')?.GetRawText() -cne '1' -or (Get-Property $element 'quest')?.GetRawText() -cne [string]$Number -or
      (Get-Property $element 'previousQuest')?.GetRawText() -cne $previous) {
    throw ('Quest {0:D2} receipt is unversioned or does not declare the prescribed quest and prerequisite.' -f $Number)
  }
  return $element
}

$receipt = Read-Receipt $Quest
$gates = Get-Property $receipt 'gates'
if ($null -eq $gates -or -not (Test-Fields $gates @('native', 'human', 'runtime'))) { throw "Quest $id receipt needs separate native, human and runtime gates." }
$reported = [ordered]@{}
foreach ($kind in 'native', 'human', 'runtime') {
  $gate = $gates.GetProperty($kind)
  $refs = Get-Property $gate 'references'
  if (-not (Test-Fields $gate @('status', 'references')) -or -not (Test-StringField $gate 'status' @('not-run', 'blocked', 'partial', 'reported')) -or
      $refs.ValueKind -ne 'Array' -or ($gate.GetProperty('status').GetString() -in 'reported', 'partial' -and $refs.GetArrayLength() -lt 1)) {
    throw "Quest $id $kind gate is malformed or reports an observation without a local reference."
  }
  foreach ($reference in $refs.EnumerateArray()) {
    if (-not (Test-Fields $reference @('path', 'sha256')) -or $reference.GetProperty('path').ValueKind -ne 'String' -or
        $reference.GetProperty('path').GetString() -imatch '\A\.hve-walkthrough/\d\d\.(?:md|json)\z' -or
        -not (Test-Digest $reference.GetProperty('path').GetString() $reference.GetProperty('sha256'))) {
      throw "Quest $id $kind gate needs local evidence other than a deliverable or receipt, with a current SHA-256."
    }
  }
  $reported[$kind] = $gate.GetProperty('status').GetString()
}
$artifactState = Get-Property $receipt 'artifact'
if ($artifactState -and $artifactState.ValueKind -eq 'String' -and $artifactState.GetString() -ceq 'blocked') {
  throw "Quest $id authorship was reported blocked; completion is not established."
}
$outcomes = Get-Property $receipt 'outcomes'
$limits = Get-Property $receipt 'limits'
if (-not $artifactState -or $artifactState.ValueKind -ne 'String' -or $artifactState.GetString() -cne 'ready' -or
    $null -eq $outcomes -or -not (Test-Fields $outcomes $expected.outcomes) -or $null -eq $limits -or $limits.ValueKind -ne 'Array' -or
    -not @($limits.EnumerateArray() | Where-Object { $_.ValueKind -eq 'String' -and (Test-Substantive $_.GetString()) }).Count) {
  throw "Quest $id receipt needs artifact ready, limits and exactly these outcomes: $($expected.outcomes -join ', ')."
}
$deliverable = Get-OutputItem ".hve-walkthrough/$id.md"
if ($deliverable -isnot [IO.FileInfo] -or -not (Test-Substantive ([IO.File]::ReadAllText($deliverable.FullName))) -or
    -not (Test-Digest ".hve-walkthrough/$id.md" (Get-Property $receipt 'artifactSha256'))) {
  throw "Quest $id deliverable .hve-walkthrough/$id.md is missing, empty or does not match artifactSha256."
}
if ($Quest -gt 1) {
  $predecessor = Read-Receipt ($Quest - 1)
  if ((Get-Property $predecessor 'artifact')?.GetRawText() -cne '"ready"' -or
      -not (Test-Digest ('.hve-walkthrough/{0:D2}.md' -f ($Quest - 1)) (Get-Property $predecessor 'artifactSha256'))) {
    throw "Quest $id needs the preceding quest's ready, unchanged deliverable."
  }
}
$cited = @{}
foreach ($outcome in $outcomes.EnumerateObject()) {
  $sources = Get-Property $outcome.Value 'sources'
  if (-not (Test-Fields $outcome.Value @('finding', 'sources')) -or $outcome.Value.GetProperty('finding').ValueKind -ne 'String' -or
      -not (Test-Substantive $outcome.Value.GetProperty('finding').GetString()) -or $sources.ValueKind -ne 'Array' -or $sources.GetArrayLength() -lt 1) {
    throw "Quest $id outcome $($outcome.Name) needs a finding and source locators."
  }
  $cited[$outcome.Name] = @(foreach ($source in $sources.EnumerateArray()) {
    $line = 0
    if (-not (Test-Fields $source @('path', 'line')) -or $source.GetProperty('path').ValueKind -ne 'String' -or
        $source.GetProperty('path').GetString() -imatch '\A\.hve-walkthrough(?:/|\z)' -or $source.GetProperty('line').ValueKind -ne 'Number' -or
        -not $source.GetProperty('line').TryGetInt32([ref]$line) -or $line -lt 1) {
      throw "Quest $id outcome $($outcome.Name) cites itself or lacks a valid source line."
    }
    $file = Get-OutputItem $source.GetProperty('path').GetString()
    $lines = @(if ($file -is [IO.FileInfo]) { [IO.File]::ReadAllLines($file.FullName) })
    if ($line -gt $lines.Count -or -not $lines[$line - 1].Trim()) { throw "Quest $id outcome $($outcome.Name) cites a missing or blank local line." }
    [IO.Path]::GetRelativePath($rootFull, $file.FullName).Replace('\', '/')
  })
}
if ($Quest -eq 1 -and 'app/web/index.html' -notin $cited['launch']) { throw 'Quest 01 launch finding must cite app/web/index.html.' }
if ($Quest -eq 2 -and -not @($cited['presentation'] | Where-Object { $ui = $_; @($cited['application'] | Where-Object {
      $logic = $_; $logic -ne $ui -and @($cited['data'] | Where-Object { $_ -ne $logic -and $_ -ne $ui }).Count }).Count }).Count) {
  throw 'Quest 02 must cite separate presentation, application and data sources.'
}
$anchorSources = @($expected.anchors | ForEach-Object { $anchorFiles[$_] })
if (-not @($cited.Values | ForEach-Object { $_ } | Where-Object { $_ -in $anchorSources }).Count) {
  throw "Quest $id outcomes must cite at least one of its anchor files: $(($anchorSources | Sort-Object -Unique) -join ', ')."
}
if ($Quest -in 7, 12) {
  if ($reported.runtime -cne 'reported') { throw "Quest $id requires a reported runtime gate with local run evidence, not a planned demonstration." }
  $runs = Get-Property $receipt 'runs'
  function Test-Run($Run) {
    $exit = 0
    $command = Get-Property $Run 'command'
    $code = Get-Property $Run 'exit'
    $null -ne $command -and $command.ValueKind -eq 'String' -and $command.GetString().Trim() -and
      $null -ne $code -and $code.ValueKind -eq 'Number' -and $code.TryGetInt32([ref]$exit) -and $exit -ge 0
  }
  if ($Quest -eq 7) {
    if ($null -eq $runs -or -not (Test-Fields $runs @('conflict', 'control')) -or -not (Test-Run $runs.GetProperty('conflict')) -or
        -not (Test-Run $runs.GetProperty('control')) -or $runs.GetProperty('conflict').GetProperty('exit').GetInt32() -ne 0 -or
        $runs.GetProperty('control').GetProperty('exit').GetInt32() -ne 0 -or
        (Get-Property $runs.GetProperty('conflict') 'detected')?.ValueKind -ne 'True' -or
        (Get-Property $runs.GetProperty('control') 'detected')?.ValueKind -ne 'False') {
      throw 'Quest 07 reproduction and control records must both exit 0 and discriminate the conflict.'
    }
  } elseif ($null -eq $runs -or -not (Test-Fields $runs @('red', 'green', 'regression')) -or
      -not (Test-Run $runs.GetProperty('red')) -or -not (Test-Run $runs.GetProperty('green')) -or -not (Test-Run $runs.GetProperty('regression')) -or
      $runs.GetProperty('red').GetProperty('exit').GetInt32() -eq 0 -or $runs.GetProperty('green').GetProperty('exit').GetInt32() -ne 0 -or
      $runs.GetProperty('regression').GetProperty('exit').GetInt32() -ne 0 -or
      $runs.GetProperty('red').GetProperty('command').GetString().Trim() -cne $runs.GetProperty('green').GetProperty('command').GetString().Trim()) {
    throw 'Quest 12 needs a failing then passing run of one test command and a passing preserved check.'
  }
}
Write-Output "Quest $id receipt shape passed for $($expected.hve -join ' then '). Self-reported gates: native=$($reported.native), human=$($reported.human), runtime=$($reported.runtime). This does not verify native invocation, workflow completion, human decisions, runtime behavior or learner competency."
