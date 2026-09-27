function Remove-PostFromState {
    param([string]$Hash)

    $jsonPath = "../.github/gist-sync-state.json"
    $json = Get-Content $jsonPath -Raw | ConvertFrom-Json
    $json.seen = @($json.seen | Where-Object { $_ -ne $Hash })
    $json | ConvertTo-Json -Depth 10 | Set-Content $jsonPath -Encoding UTF8
}

function Find-Post {
    param([string]$HashOrName)

    $postsDir = "../posts"

    $pattern = if ($HashOrName -match '^[0-9a-fA-F]+$') {
        "$HashOrName*"
    } else {
        "*$HashOrName*"
    }

    $matched = Get-ChildItem $postsDir -File |
        Where-Object { $_.Name -like $pattern }

    if ($matched.Count -gt 1) { throw "匹配到多个帖子！" }
    if (-not $matched) { throw "未找到匹配的帖子！" }

    $matched
}

function Remove-Post {

    # delete a markdown; remove hash from json
    # md format: 0d84a3d2d3d2d77a151a3f10eebc8e8f_样条曲线.md
    # json format: {"seen":["0d84a3d2d3d2d77a151a3f10eebc8e8f",]}
    
    param([string]$HashOrName)

    $post = Find-Post $HashOrName
    $hash = $post.BaseName -replace '^([^_]+)_.*$', '$1'

    Remove-Item $post.FullName -Force
    Remove-PostFromState $hash
}