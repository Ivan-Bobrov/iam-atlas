# Node Schema

```json
{
  // string, required, globally unique, immutable. System-generated node identifier.
  "id": "n-000123",
  // string or null, required. Must reference an existing parent node. Null only for the root node.
  "parentId": "n-000001",
  // string, required, globally unique. Concise display label shown in the hierarchy.
  "shortLabel": "RBAC",
  // string, required, globally unique. Full human-readable node label.
  "fullLabel": "Role-Based Access Control",
  // string, required. Brief concept description.
  "description": "Access control model based on roles assigned to users.",
  // object, required. Primary source justifying the node.
  "anchorSource": {
    // string, required. Human-readable citation.
    "cite": "Sandhu et al., 1996",
    // string, required. Valid URL.
    "url": "https://doi.org/10.1109/1.485845"
  },
  // array of source objects, required. Additional supporting references.
  "supportingSources": [
    {
      // string, required inside each source object.
      "cite": "Doe et al., 2020",
      // string, required inside each source object.
      "url": "https://doi.org/10.1109/2.485845"
    }
  ],
  // string, optional. Editorial note or rationale.
  "notes": "Original term in the source differs slightly from the label used in the taxonomy."
}
```
