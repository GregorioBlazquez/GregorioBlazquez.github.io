---
role: Author. Bachelor's theses in Mathematics and Computer Science
status: Finished in 2024, in collaboration with Oliver Wyman
---

## The question

A model can be right most of the time and still be unable to say why. If it decides on a loan, that is not enough: the decision has to be explained, and checked for unfairness. I spent both of my bachelor's theses on that question, one from each degree.

## The theory

The Mathematics thesis builds the formal basis of SHAP. This method shares out the credit for a prediction among the variables, just as Shapley values share out a gain among the players of a cooperative game. It ends by applying it to a real case, explaining single decisions and the model as a whole.

## The practice

The Computer Science thesis tests the most common techniques (PFI, PDP, ALE, LIME and SHAP) on different data. This is what I found:

- **Not every measure of importance can be trusted.** The one built into a random forest can inflate numerical variables. PFI proved more robust, above all when the model had overfitted.
- **Bias is learned, and it can be seen.** With credit risk data, models could pick up patterns that discriminate by gender. SHAP helped to spot them.
- **Explaining also helps to fix.** In a classifier of sentiment in texts, LIME and SHAP brought preprocessing mistakes and overfitting to light.
- **Charts can be wrong too.** On artificial data, where the right answer is known, PDP and ALE drifted from the theoretical result.

With many variables, explaining a model well is still hard.
