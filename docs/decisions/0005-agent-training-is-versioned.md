# 0005. Agent training is versioned

**Status:** Accepted

"Training" an agent means changing what it is given at run time: instructions, firm knowledge, good and poor examples, a rubric, and expert feedback folded into the instructions. There is no model fine-tuning. Every change to instructions, knowledge, examples, rubric or contract creates a new version, so test scores and review scores can be compared across versions.
