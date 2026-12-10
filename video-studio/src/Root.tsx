import { Composition } from "remotion";
import AuraAcademicDemo, {
  meta as auraDemoMeta,
} from "./videos/aura-academic-demo";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="aura-academic-demo"
        component={AuraAcademicDemo}
        {...auraDemoMeta}
      />
    </>
  );
};
