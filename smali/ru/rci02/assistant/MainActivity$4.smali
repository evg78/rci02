.class Lru/rci02/assistant/MainActivity$4;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->saveToDocuments(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$b64:Ljava/lang/String;

.field final synthetic val$mime:Ljava/lang/String;

.field final synthetic val$name:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 293
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$4;->val$reqId:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$4;->val$b64:Ljava/lang/String;

    iput-object p4, p0, Lru/rci02/assistant/MainActivity$4;->val$name:Ljava/lang/String;

    iput-object p5, p0, Lru/rci02/assistant/MainActivity$4;->val$mime:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 10

    .prologue
    const/4 v6, 0x0

    .line 295
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1d

    if-ge v0, v1, :cond_13

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$4;->val$reqId:Ljava/lang/String;

    const-string v2, ""

    const-string v3, "legacy"

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 324
    :goto_12
    return-void

    .line 298
    :cond_13
    :try_start_13
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$4;->val$b64:Ljava/lang/String;

    const/4 v1, 0x0

    invoke-static {v0, v1}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v8

    .line 299
    new-instance v0, Landroid/content/ContentValues;

    invoke-direct {v0}, Landroid/content/ContentValues;-><init>()V

    .line 300
    const-string v1, "_display_name"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$4;->val$name:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 301
    const-string v1, "mime_type"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$4;->val$mime:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 302
    const-string v1, "relative_path"

    const-string v2, "Documents/RCi02"

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 303
    const-string v1, "is_pending"

    const/4 v2, 0x1

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/Integer;)V

    .line 304
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v1}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    const-string v2, "external"

    invoke-static {v2}, Landroid/provider/MediaStore$Files;->getContentUri(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-virtual {v1, v2, v0}, Landroid/content/ContentResolver;->insert(Landroid/net/Uri;Landroid/content/ContentValues;)Landroid/net/Uri;
    :try_end_4d
    .catch Ljava/lang/Exception; {:try_start_13 .. :try_end_4d} :catch_13d

    move-result-object v1

    .line 305
    if-nez v1, :cond_87

    :try_start_50
    new-instance v0, Ljava/io/IOException;

    const-string v2, "MediaStore \u043d\u0435 \u0441\u043e\u0437\u0434\u0430\u043b \u0444\u0430\u0439\u043b"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_58
    .catch Ljava/lang/Exception; {:try_start_50 .. :try_end_58} :catch_58

    .line 320
    :catch_58
    move-exception v0

    .line 321
    :goto_59
    if-eqz v1, :cond_66

    :try_start_5b
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    const/4 v3, 0x0

    const/4 v4, 0x0

    invoke-virtual {v2, v1, v3, v4}, Landroid/content/ContentResolver;->delete(Landroid/net/Uri;Ljava/lang/String;[Ljava/lang/String;)I
    :try_end_66
    .catch Ljava/lang/Exception; {:try_start_5b .. :try_end_66} :catch_13a

    .line 322
    :cond_66
    :goto_66
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$4;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u0444\u0430\u0439\u043b: "

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_12

    .line 306
    :cond_87
    :try_start_87
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, v1}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;

    move-result-object v2

    .line 307
    if-nez v2, :cond_9b

    new-instance v0, Ljava/io/IOException;

    const-string v2, "\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0444\u0430\u0439\u043b \u0434\u043b\u044f \u0437\u0430\u043f\u0438\u0441\u0438"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_9b
    .catch Ljava/lang/Exception; {:try_start_87 .. :try_end_9b} :catch_58

    .line 308
    :cond_9b
    :try_start_9b
    invoke-virtual {v2, v8}, Ljava/io/OutputStream;->write([B)V

    invoke-virtual {v2}, Ljava/io/OutputStream;->flush()V
    :try_end_a1
    .catchall {:try_start_9b .. :try_end_a1} :catchall_124

    :try_start_a1
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    .line 309
    new-instance v0, Landroid/content/ContentValues;

    invoke-direct {v0}, Landroid/content/ContentValues;-><init>()V

    .line 310
    const-string v2, "is_pending"

    const/4 v3, 0x0

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    invoke-virtual {v0, v2, v3}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/Integer;)V

    .line 311
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v2

    const/4 v3, 0x0

    const/4 v4, 0x0

    invoke-virtual {v2, v1, v0, v3, v4}, Landroid/content/ContentResolver;->update(Landroid/net/Uri;Landroid/content/ContentValues;Ljava/lang/String;[Ljava/lang/String;)I

    .line 312
    iget-object v7, p0, Lru/rci02/assistant/MainActivity$4;->val$name:Ljava/lang/String;
    :try_end_c0
    .catch Ljava/lang/Exception; {:try_start_a1 .. :try_end_c0} :catch_58

    .line 315
    :try_start_c0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    const/4 v2, 0x1

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "_display_name"

    aput-object v4, v2, v3

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-virtual/range {v0 .. v5}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;
    :try_end_d4
    .catch Ljava/lang/Exception; {:try_start_c0 .. :try_end_d4} :catch_129
    .catchall {:try_start_c0 .. :try_end_d4} :catchall_132

    move-result-object v0

    .line 316
    if-eqz v0, :cond_14a

    :try_start_d7
    invoke-interface {v0}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v2

    if-eqz v2, :cond_14a

    const/4 v2, 0x0

    invoke-interface {v0, v2}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;
    :try_end_e1
    .catch Ljava/lang/Exception; {:try_start_d7 .. :try_end_e1} :catch_144
    .catchall {:try_start_d7 .. :try_end_e1} :catchall_141

    move-result-object v7

    move-object v2, v7

    .line 317
    :goto_e3
    if-eqz v0, :cond_148

    :try_start_e5
    invoke-interface {v0}, Landroid/database/Cursor;->close()V

    move-object v0, v2

    .line 318
    :goto_e9
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v3, "where"

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u0414\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u044b/RCi02/"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v3, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "uri"

    invoke-virtual {v1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v0, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v0, "size"

    array-length v3, v8

    invoke-virtual {v2, v0, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 319
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$4;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$4;->val$reqId:Ljava/lang/String;

    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v2

    const-string v4, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v3, v2, v4}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto/16 :goto_12

    .line 308
    :catchall_124
    move-exception v0

    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    throw v0

    .line 317
    :catch_129
    move-exception v0

    move-object v0, v6

    :goto_12b
    if-eqz v0, :cond_146

    invoke-interface {v0}, Landroid/database/Cursor;->close()V

    move-object v0, v7

    goto :goto_e9

    :catchall_132
    move-exception v0

    move-object v2, v0

    :goto_134
    if-eqz v6, :cond_139

    invoke-interface {v6}, Landroid/database/Cursor;->close()V

    :cond_139
    throw v2
    :try_end_13a
    .catch Ljava/lang/Exception; {:try_start_e5 .. :try_end_13a} :catch_58

    .line 321
    :catch_13a
    move-exception v1

    goto/16 :goto_66

    .line 320
    :catch_13d
    move-exception v0

    move-object v1, v6

    goto/16 :goto_59

    .line 317
    :catchall_141
    move-exception v2

    move-object v6, v0

    goto :goto_134

    :catch_144
    move-exception v2

    goto :goto_12b

    :cond_146
    move-object v0, v7

    goto :goto_e9

    :cond_148
    move-object v0, v2

    goto :goto_e9

    :cond_14a
    move-object v2, v7

    goto :goto_e3
.end method
