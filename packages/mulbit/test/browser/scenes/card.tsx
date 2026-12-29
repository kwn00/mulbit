import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Avatar, AvatarGroup } from "../../../src/components/avatar/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { Card, CardBody, CardFooter, CardHeader, CardMedia } from "../../../src/components/card/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { Text } from "../../../src/components/text/index.ts";
import { MoreIcon } from "../../../src/icons.tsx";

const variants = ["solid", "glass"] as const;
const column = { flex: "1 1 280px", maxWidth: 340 } as const;

export default function Scene() {
  return (
    <VStack gap="x5" style={{ padding: 16 }}>
      {variants.map((variant) => (
        <HStack key={variant} gap="x5" align="stretch" wrap>
          <Card variant={variant} style={column}>
            <CardMedia ratio={16 / 9}>
              <img src="/reef.webp" alt="산호 사이의 물고기" />
              <Badge variant="glass" style={{ position: "absolute", top: 12, insetInlineStart: 12 }}>
                모집 중
              </Badge>
            </CardMedia>
            <CardHeader title="해 질 녘 바다 산책" description="물이 빠지는 시간에 맞춰 두 시간쯤 천천히 걸어요." />
            <CardFooter>
              <AvatarGroup size="small" max={3} aria-label="참여자 8명">
                {["leaf", "reef", "dawn", "mist", "dusk"].map((name) => (
                  <Avatar key={name} src={`/${name}.webp`} alt={name} />
                ))}
              </AvatarGroup>
              <ActionButton size="small" variant="neutralWeak" style={{ marginInlineStart: "auto" }}>
                신청하기
              </ActionButton>
            </CardFooter>
          </Card>
          <Card variant={variant} style={column} padding="large">
            <CardHeader
              title="저장 공간"
              description="사진과 동영상이 가장 많아요"
              trailing={<ActionButton size="small" variant="ghost" icon={<MoreIcon />} aria-label="더 보기" />}
            />
            <CardBody>
              <Text textStyle="t9" weight="bold">
                48.2GB
              </Text>
              <Text textStyle="t4" tone="neutralMuted">
                {" "}
                / 128GB
              </Text>
            </CardBody>
            <CardFooter>
              <ActionButton fullWidth variant="neutralWeak">
                정리하기
              </ActionButton>
            </CardFooter>
          </Card>
          <Card variant={variant} style={column} render={<a href="#trip" />}>
            <CardMedia inset ratio={16 / 9}>
              <img src="/leaf.webp" alt="" />
            </CardMedia>
            <CardHeader title="잎 사이로 드는 빛" description="카드 전체가 링크예요" trailing={<Badge tone="brand">새 글</Badge>} />
          </Card>
          <Card variant={variant} padding="none" style={column}>
            <CardMedia ratio={4 / 3}>
              <img src="/dawn.webp" alt="동틀 무렵" />
            </CardMedia>
          </Card>
          <Card variant={variant} style={column}>
            <CardHeader title="사진이 아래에 있는 카드" />
            <CardMedia inset ratio={16 / 9}>
              <picture>
                <img src="/dusk.webp" alt="해 질 무렵" />
              </picture>
            </CardMedia>
          </Card>
          <Card variant={variant} style={column} onClick={() => {}}>
            <HStack gap="x3" align="start">
              <CardMedia ratio={1} style={{ width: 72 }}>
                <img src="/mist.webp" alt="" />
              </CardMedia>
              <CardHeader style={{ flex: 1 }} title="안개 낀 아침" description="가로로 놓은 사진과 글, 눌러서 열 수 있어요" />
            </HStack>
          </Card>
        </HStack>
      ))}
      {/* Laid out by the page: a picture in line with the text, in a grid, in a row where it has only a height, as high as it is by itself, and in what is left of a card. */}
      <HStack gap="x5" align="start" wrap>
        <Card style={column}>
          <CardMedia ratio={16 / 9}>
            <Badge variant="glass" style={{ position: "absolute", top: 12, insetInlineStart: 12, zIndex: 1 }}>
              마감
            </Badge>
            <img src="/dusk.webp" alt="해 질 무렵" style={{ height: "auto" }} />
          </CardMedia>
          <CardHeader title="제 높이대로 둔 사진" />
        </Card>
        <Card style={{ ...column, height: 220 }}>
          <CardMedia style={{ flex: 1 }}>
            <img src="/mist.webp" alt="안개" />
          </CardMedia>
          <CardHeader title="남는 자리를 채운 사진" description="높이가 정해진 카드예요" />
        </Card>
        <Card style={column}>
          <CardHeader title="글과 나란한 사진" />
          <CardMedia ratio={2} style={{ marginInline: 0, borderRadius: 12 }}>
            <img src="/reef.webp" alt="산호" />
          </CardMedia>
        </Card>
        <Card style={{ ...column, display: "grid", gridTemplateColumns: "96px 1fr" }}>
          <CardMedia ratio={1} style={{ margin: 0, borderRadius: 12 }}>
            <img src="/leaf.webp" alt="잎" />
          </CardMedia>
          <CardHeader title="격자에 놓은 사진" description="사진 옆에 글이 있어요" />
        </Card>
        <Card style={{ ...column, flexDirection: "row", alignItems: "flex-start", gap: 32 }}>
          <CardMedia ratio={1} style={{ height: 96 }}>
            <img src="/dawn.webp" alt="동틀 무렵" />
          </CardMedia>
          <CardHeader style={{ flex: 1 }} title="줄에 놓은 사진" description="높이만 정했어요" />
        </Card>
      </HStack>
    </VStack>
  );
}
