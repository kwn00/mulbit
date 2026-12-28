import { Card, Checkbox, CheckboxGroup, HStack } from "@mulbit/react";

export default function Tones() {
  return (
    <HStack gap="x4" wrap justify="center">
      <Card padding="large">
        <CheckboxGroup label="brand" tone="brand" defaultValue={["photo", "video"]}>
          <Checkbox value="photo" label="사진" />
          <Checkbox value="video" label="동영상" />
          <Checkbox value="file" label="문서" />
        </CheckboxGroup>
      </Card>
      <Card padding="large">
        <CheckboxGroup label="neutral" tone="neutral" defaultValue={["photo", "video"]}>
          <Checkbox value="photo" label="사진" />
          <Checkbox value="video" label="동영상" />
          <Checkbox value="file" label="문서" />
        </CheckboxGroup>
      </Card>
    </HStack>
  );
}
