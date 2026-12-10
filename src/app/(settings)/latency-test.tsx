import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

const API_CONFIG_KEY = "@api_config";

type TestResult = {
  model: string;
  ttft: number | null;
  totalTime: number | null;
  status: "success" | "error" | "pending";
  error?: string;
};

export default function LatencyTestScreen() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const runTest = async () => {
    const json = await AsyncStorage.getItem(API_CONFIG_KEY);
    if (!json) {
      setResults([
        {
          model: "No API config",
          ttft: null,
          totalTime: null,
          status: "error",
          error: "Please configure API first",
        },
      ]);
      return;
    }

    const { apiKey, baseURL } = JSON.parse(json);
    if (!apiKey || !baseURL) {
      setResults([
        {
          model: "Invalid config",
          ttft: null,
          totalTime: null,
          status: "error",
          error: "API key or base URL missing",
        },
      ]);
      return;
    }

    setIsTesting(true);
    setResults([]);

    // 测试当前配置
    const result = await testLatency(apiKey, baseURL);
    setResults([result]);
    setIsTesting(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-background text-foreground"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="px-5 pb-10"
    >
      <Text className="text-[13px] font-medium text-muted-foreground mt-6 mb-2">
        Test your API endpoint latency
      </Text>

      <Pressable
        onPress={runTest}
        disabled={isTesting}
        className="bg-foreground rounded-xl mt-4 py-3.5 items-center active:opacity-80 border-continuous"
      >
        <Text className="text-[17px] font-semibold text-background">
          {isTesting ? "Testing..." : "Run Test"}
        </Text>
      </Pressable>

      {results.length > 0 && (
        <View className="mt-6 gap-3">
          {results.map((r, i) => (
            <View
              key={i}
              className="bg-muted rounded-xl p-4 border-continuous"
            >
              <Text className="text-[17px] font-medium text-foreground">
                {r.model}
              </Text>

              {r.status === "success" && (
                <View className="mt-2 gap-1">
                  <Text className="text-[15px] text-foreground">
                    Time to first token: {r.ttft}ms
                  </Text>
                  <Text className="text-[15px] text-foreground">
                    Total time: {r.totalTime}ms
                  </Text>
                </View>
              )}

              {r.status === "error" && (
                <Text className="text-[15px] text-red-500 mt-2">
                  Error: {r.error}
                </Text>
              )}

              {r.status === "pending" && (
                <Text className="text-[15px] text-muted-foreground mt-2">
                  Testing...
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      <View className="h-px bg-border my-6" />

      <Text className="text-[15px] font-medium text-muted-foreground mb-2">
        What is measured
      </Text>
      <Text className="text-[13px] text-muted-foreground leading-relaxed">
        • TTFT (Time To First Token): How quickly the API starts responding.{"\n"}
        • Total Time: Full response completion.{"\n"}
        • Test message: "Hello" (minimal tokens to reduce cost).
      </Text>
    </ScrollView>
  );
}

async function testLatency(
  apiKey: string,
  baseURL: string,
): Promise<TestResult> {
  const startTime = Date.now();
  let ttft: number | null = null;

  try {
    const res = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: "Hello" }],
        max_tokens: 5,
        stream: true,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        model: "gpt-4o-mini",
        ttft: null,
        totalTime: null,
        status: "error",
        error: `HTTP ${res.status}: ${text.slice(0, 100)}`,
      };
    }

    const reader = res.body?.getReader();
    if (!reader) throw new Error("No response body");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // 检测第一个数据块
      if (ttft === null && buffer.includes("data:")) {
        ttft = Date.now() - startTime;
      }
    }

    return {
      model: "gpt-4o-mini",
      ttft,
      totalTime: Date.now() - startTime,
      status: "success",
    };
  } catch (err) {
    return {
      model: "gpt-4o-mini",
      ttft: null,
      totalTime: null,
      status: "error",
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}
