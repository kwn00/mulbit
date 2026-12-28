import { Card, ComboboxField } from "@mulbit/react";

const names = "강릉 거제 경주 광주 군산 남해 단양 담양 대구 대전 목포 보령 부산 서귀포 서울 속초 순천 안동 여수 영주 울릉도 울산 인천 전주 제주 춘천 태안 통영 평창 포항";
const cities = names.split(" ").map((name) => ({ value: name, label: name }));

export default function Preview() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <ComboboxField label="여행할 곳" options={cities} placeholder="도시 이름" description="초성으로도 찾을 수 있어요" />
    </Card>
  );
}
