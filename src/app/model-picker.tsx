import { AndroidGrabber } from "@/components/grabber";
import { Icon } from "@/components/icon";
import { useModel } from "@/components/model-context";
import { cn } from "@/utils/tailwind";
import type { LucideIcon } from "lucide-react-native";
import {
  Archive,
  Check,
  Pencil,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react-native";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";

function ActionRow({
  icon,
  label,
  destructive,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  destructive?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-5 py-3.5 gap-3.5 active:bg-muted"
    >
      <Icon
        icon={icon}
        className={cn(
          "w-5 h-5",
          destructive ? "text-red-500" : "text-foreground",
        )}
      />
      <Text
        className={cn(
          "flex-1 text-[17px]",
          destructive ? "text-red-500" : "text-foreground",
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function ModelPickerSheet() {
  const {
    models,
    selectedModel,
    setSelectedModel,
    extendedThinking,
    setExtendedThinking,
    isLoadingModels,
    refreshModels,
  } = useModel();

  return (
    <ScrollView
      className="flex-1"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="android:pb-safe"
    >
      <AndroidGrabber />

      {/* 模型列表 */}
      <View className="pt-2">
        <View className="flex-row items-center justify-between px-5 py-2">
          <Text className="text-[13px] font-medium text-muted-foreground">
            Models
          </Text>
          <Pressable
            onPress={refreshModels}
            disabled={isLoadingModels}
            className="flex-row items-center gap-1 active:opacity-60"
          >
            <Icon
              icon={RefreshCw}
              className={cn(
                "w-4 h-4 text-muted-foreground",
                isLoadingModels && "animate-spin",
              )}
            />
            <Text className="text-[13px] text-muted-foreground">
              {isLoadingModels ? "Loading..." : "Refresh"}
            </Text>
          </Pressable>
        </View>

        {models.map((model) => (
          <Pressable
            key={model.id}
            onPress={() => setSelectedModel(model.id)}
            className="flex-row items-center px-5 py-3 gap-3 active:bg-muted"
          >
            <View className="flex-1">
              <Text className="text-[17px] text-foreground">{model.label}</Text>
              {model.subtitle && (
                <Text className="text-[13px] text-muted-foreground">
                  {model.subtitle}
                </Text>
              )}
            </View>
            {selectedModel === model.id && (
              <Icon icon={Check} className="w-5 h-5 text-blue-500" />
            )}
          </Pressable>
        ))}
      </View>

      <View className="h-px bg-border mx-5 my-1" />

      {/* 操作 */}
      <View className="pt-2">
        <ActionRow icon={Archive} label="Add to project" onPress={() => {}} />
        <ActionRow icon={Star} label="Star" onPress={() => {}} />
        <ActionRow icon={Pencil} label="Rename" onPress={() => {}} />
        <ActionRow
          icon={Trash2}
          label="Delete"
          destructive
          onPress={() => {}}
        />
      </View>

      <View className="h-px bg-border mx-5 my-1" />

      {/* Extended thinking */}
      <View className="flex-row items-center px-5 py-3 gap-3.5">
        <Icon icon={Sparkles} className="w-5 h-5 text-foreground" />
        <View className="flex-1">
          <Text className="text-[17px] text-foreground">Extended thinking</Text>
          <Text className="text-[13px] text-muted-foreground">
            Think longer for complex tasks
          </Text>
        </View>
        <Switch value={extendedThinking} onValueChange={setExtendedThinking} />
      </View>
    </ScrollView>
  );
}
