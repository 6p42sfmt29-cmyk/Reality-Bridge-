# Silverline Worlds — Integration Diagrams

These diagrams describe how new capabilities attach to the existing application. Existing paths are shown explicitly.

## 1. Current shell extended into Silverline

```mermaid
flowchart TD
    Main["src/main.tsx&lt;br/&gt;existing React bootstrap"]
    App["src/App.tsx&lt;br/&gt;existing root composition"]
    Shell["src/components/layout/AppShell.tsx&lt;br/&gt;existing shell, extended"]
    Sidebar["src/components/layout/Sidebar.tsx&lt;br/&gt;existing sidebar, extended"]
    Nav["src/components/navigation/PrimaryNavigation.tsx&lt;br/&gt;existing nav, extended"]
    Pages["src/pages/*&lt;br/&gt;existing page adapters"]
    Main --&gt; App
    App --&gt; Shell
    Shell --&gt; Sidebar
    Sidebar --&gt; Nav
    App --&gt; Pages
```

## 2. New Core and service boundaries

```mermaid
flowchart TB
    UI["Existing shell and page adapters"]
    Modules["New Studio modules"]
    Core["New src/core contracts"]
    Services["New src/services adapters"]
    Storage["Storage adapter"]
    Files["File import/export adapter"]
    Auth["Free account/auth adapter"]
    Sync["Account sync adapter"]
    AI["Provider-neutral AI gateway"]

    UI --&gt; Core
    UI --&gt; Modules
    Modules --&gt; Core
    Core --&gt; Services
    Services --&gt; Storage
    Services --&gt; Files
    Services --&gt; Auth
    Services --&gt; Sync
    Services --&gt; AI
```

## 3. Existing page transition

```mermaid
flowchart LR
    Overview["OverviewPage.tsx"] --&gt; Dashboard["Silverline Dashboard"]
    Characters["CharactersPage.tsx"] --&gt; CharacterStudio["Character Studio"]
    Adventures["AdventuresPage.tsx"] --&gt; WorldStudio["World Studio"]
    Adventures --&gt; AdventureStudio["Adventure Studio"]
    Sessions["SessionsPage.tsx"] --&gt; RP["RP Space"]
```

The existing Adventures page is a transition point; worldbuilding and adventure authoring become separate domains.

## 4. Shared agent framework

```mermaid
flowchart TB
    Gateway["services/ai provider gateway"]
    Framework["core/agents shared contracts and orchestration"]
    Character["Character Studio agent"]
    World["World Studio agent"]
    Adventure["Adventure Studio agent"]
    RP["RP Runtime agent"]
    Review["Marketplace review agent - later"]
    Gateway --&gt; Framework
    Framework --&gt; Character
    Framework --&gt; World
    Framework --&gt; Adventure
    Framework --&gt; RP
    Framework --&gt; Review
```

## 5. Implementation dependency order

```mermaid
flowchart TD
    A["Preserve and extend existing shell"]
    B["Shared Core contracts and project context"]
    C["Storage and file interfaces"]
    D["Character Studio vertical slice"]
    E["World Studio"]
    F["Adventure Studio"]
    G["RP Space runtime"]
    H["Library / Marketplace / Community"]
    A --&gt; B --&gt; C --&gt; D --&gt; E --&gt; F --&gt; G --&gt; H
```

This is a sequencing guide, not a requirement that every service be fully implemented before UI work. Build and validate vertical slices while keeping shared boundaries stable.
