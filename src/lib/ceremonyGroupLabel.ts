// 시상식 화면과 상장 "소속"에 쓰는 국 이름. 국 이름은 그대로("기획국"), 군바리 그룹만 화면 이름 "국방부"로 바꾼다.
import { BELT_SKY_LABEL } from "./skyGroupLabel";
import { TREE_STAR_GROUP_NAME } from "./treeStarGroup";

export function ceremonyGroupLabel(groupName: string) {
  return groupName === TREE_STAR_GROUP_NAME ? BELT_SKY_LABEL : groupName;
}
