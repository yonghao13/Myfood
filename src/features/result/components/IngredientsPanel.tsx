import { Collapsible } from '../../../ui/components';
import IngredientsText from './IngredientsText';

type Props = {
  ingredientsText: string | null;
};

/**
 * The full ingredient list, collapsed by default. It has to stay on the page — a user must be
 * able to check what the score was built from — but an untruncated label pushed the flags and
 * the actions off screen, which is the worse failure.
 */
export default function IngredientsPanel({ ingredientsText }: Props) {
  if (!ingredientsText) {
    return null;
  }

  return (
    <Collapsible title="Ingredients">
      <IngredientsText ingredientsText={ingredientsText} />
    </Collapsible>
  );
}
