## Demo Walkthrough

PolyglotMesh brings code editing, execution, and runtime metrics into one browser workspace. The **Pricing Engine** workspace shows how a developer can edit a script, run it, inspect the output, and revisit the run later.

### Try a Python pricing script

Open a Python tab in the workspace and paste this code:

```python
base_price = 49.99
demand_factor = 1.08
region_multiplier = 0.96

final_price = base_price * demand_factor * region_multiplier
print(f"Dynamic price: ${final_price:.2f}")
```

With the backend running, click **Run code**. The console should show:

```text
Dynamic price: $51.83
```

1. Open **Execution metrics** to see how long the run took and which resource measurements are available.
2. Click **Save** to keep the script for reuse.
3. Open **Execution history** to revisit the run.

### Language support

| Language | Execution mode |
| --- | --- |
| Python | GraalVM Polyglot guest context |
| JavaScript | GraalVM Polyglot guest context |
| Ruby | GraalVM Polyglot guest context |
| Java | Restricted single-file `Main` console runner |