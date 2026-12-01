package com.PolyglotMesh.service;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.HostAccess;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class DataExchangeService {

    public Map<String, Object> exchangeData() {

        HashMap<String, Object> data = new HashMap<>();

        data.put("name", "Ummera");
        data.put("score", 80);

        try (Context context = Context.newBuilder("python")
                .allowHostAccess(HostAccess.ALL)
                .allowHostClassLookup(className -> false)
                .allowIO(false)
                .allowNativeAccess(false)
                .allowCreateThread(false)
                .build()) {

            context.getBindings("python")
                    .putMember("data", data);

            context.eval("python",
                    "data['score'] = data['score'] + 10");

            return data;
        }
    }
}