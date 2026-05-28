import { Avatar, UserPill } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function AvatarPage() {
  return (
    <DocSection id="avatar" title="Avatar & user pill" desc="Person identity at three sizes">
      <Specimen label="AVATAR" name="Sizes" span={6} spec={<Token>size={'{24 | 32 | 40}'}</Token>}>
        <Avatar initials="BF" size={24} />
        <Avatar initials="DT" size={32} />
        <Avatar initials="AK" size={40} />
      </Specimen>
      <Specimen label="USER PILL" name="User pill" span={6}>
        <UserPill count={1} />
        <UserPill count={3} />
      </Specimen>
    </DocSection>
  );
}
