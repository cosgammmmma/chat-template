import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

const STORAGE_KEY = "@api_config";

export type ApiConfig = {
  apiKey: string;
  baseURL: string;
};

export async function getApiConfig(): Promise<ApiConfig | null> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
}

export async function saveApiConfig(config: ApiConfig) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export default function ApiConfigScreen() {
  const [apiKey, setApiKey] = useState("");
  const [baseURL, setBaseURL] = useState("https://api.openai.com/v1");

  useEffect(() => {
    getApiConfig().then((config) => {
      if (config) {
        setApiKey(config.apiKey);
        setBaseURL(config.baseURL);
      }
    });
  }, []);

  const handleSave = async () => {
    await saveApiConfig({ apiKey, baseURL });
  };

  return (
    <ScrollView
      className="flex-1 bg-background text-foreground"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="px-5 pb-10"
      keyboardDismissMode="interactive"
    >
      <Text className="text-[13px] font-medium text-muted-foreground mt-6 mb-2">
        API Key
      </Text>
      <TextInput
        value={apiKey}
        onChangeText={setApiKey}
        placeholder="sk-..."
        secureTextEntry
        className="bg-muted rounded-xl px-4 py-3 text-[17px] text-foreground border-continuous"
        placeholderTextColor="#999"
      />

      <Text className="text-[13px] font-medium text-muted-foreground mt-5 mb-2">
        Base URL
      </Text>
      <TextInput
        value={baseURL}
        onChangeText={setBaseURL}
        placeholder="https://api.openai.com/v1"
        autoCapitalize="none"
        keyboardType="url"
        className="bg-muted rounded-xl px-4 py-3 text-[17px] text-foreground border-continuous"
        placeholderTextColor="#999"
      />
      <Text className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
        Use your own OpenAI-compatible endpoint, e.g. OpenRouter, DeepSeek, or
        a proxy relay.
      </Text>

      <Pressable
        onPress={handleSave}
        className="bg-foreground rounded-xl mt-6 py-3.5 items-center active:opacity-80 border-continuous"
      >
        <Text className="text-[17px] font-semibold text-background">
          Save Configuration
        </Text>
      </Pressable>

      <View className="h-px bg-border my-6" />

      <Text className="text-[15px] font-medium text-muted-foreground mb-2">
        Common Providers
      </Text>
      <View className="gap-2">
        <ProviderRow name="OpenAI" url="https://api.openai.com/v1" />
        <ProviderRow name="OpenRouter" url="https://openrouter.ai/api/v1" />
        <ProviderRow name="DeepSeek" url="https://api.deepseek.com/v1" />
        <ProviderRow name="SiliconFlow" url="https://api.siliconflow.cn/v1" />
      </View>
    </ScrollView>
  );
}

function ProviderRow({ name, url }: { name: string; url: string }) {
  return (
    <View className="flex-row items-center justify-between bg-muted rounded-xl px-4 py-3 border-continuous">
      <Text className="text-[15px] text-foreground">{name}</Text>
      <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
        {url}
      </Text>
    </View>
  );
}
